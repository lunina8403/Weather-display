import { useState } from "react";
import dynamic from "next/dynamic";
// 动态导入地图组件，避免 SSR 报错
const MapView = dynamic(() => import("./MapView"), { ssr: false });

const API_KEY = "46c2bd484b07ad3f9105ba361d1aed31";

export default function Home() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [date, setDate] = useState("");
  const [historyWeather, setHistoryWeather] = useState<any>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // 查询实时天气
  const fetchWeather = async () => {
    if (!city) {
      setError("请输入城市名称");
      setWeather(null);
      return;
    }
    setLoading(true);
    setError("");
    setWeather(null);
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=zh_cn`
      );
      if (!res.ok) {
        throw new Error("未找到该城市或API出错");
      }
      const data = await res.json();
      setWeather(data);
    } catch (e: any) {
      setError(e.message || "查询失败");
    } finally {
      setLoading(false);
    }
  };

  // 查询历史天气
  const fetchHistoryWeather = async () => {
    if (!city || !date) {
      setError("请输入城市和日期");
      setHistoryWeather(null);
      return;
    }
    setLoadingHistory(true);
    setError("");
    setHistoryWeather(null);
    try {
      // 先查城市坐标
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`
      );
      if (!geoRes.ok) throw new Error("城市坐标获取失败");
      const geoData = await geoRes.json();
      if (!geoData[0]) throw new Error("未找到该城市");
      const { lat, lon } = geoData[0];
      // 日期转时间戳（UTC 零点）
      const dt = Math.floor(new Date(date + "T00:00:00Z").getTime() / 1000);
      // 历史天气接口（仅支持过去5天）
      const hisRes = await fetch(
        `https://api.openweathermap.org/data/2.5/onecall/timemachine?lat=${lat}&lon=${lon}&dt=${dt}&appid=${API_KEY}&units=metric&lang=zh_cn`
      );
      if (!hisRes.ok) throw new Error("历史天气获取失败");
      const hisData = await hisRes.json();
      setHistoryWeather({ ...hisData, city: geoData[0].name });
    } catch (e: any) {
      setError(e.message || "历史天气查询失败");
    } finally {
      setLoadingHistory(false);
    }
  };
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 to-blue-300 p-4">
      <h1 className="text-3xl font-bold mb-6">实时天气查询与可视化</h1>
      <div className="flex flex-col sm:flex-row gap-4 mb-6 w-full max-w-md">
        <input
          type="text"
          value={city}
          onChange={e => setCity(e.target.value)}
          placeholder="请输入城市名，如 Qingdao 或 青岛"
          className="px-4 py-2 rounded border border-gray-300 focus:outline-none focus:ring focus:ring-blue-400 flex-1"
        />
        <button
          onClick={fetchWeather}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          disabled={loading}
        >
          {loading ? "查询中..." : "查询天气"}
        </button>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 mb-6 w-full max-w-md items-center">
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className="px-4 py-2 rounded border border-gray-300 focus:outline-none focus:ring focus:ring-blue-400"
          max={new Date(Date.now() - 86400000).toISOString().split("T")[0]}
        />
        <button
          onClick={fetchHistoryWeather}
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
          disabled={loadingHistory}
        >
          {loadingHistory ? "查询中..." : "查询历史天气"}
        </button>
      </div>
  {error && <div className="text-red-500 mb-4">{error}</div>}
      {weather && (
        <>
          <div className="bg-white/80 rounded-xl shadow-xl p-8 w-full max-w-md flex flex-col items-center animate-fade-in">
            <h2 className="text-2xl font-bold mb-4 text-blue-700 flex items-center gap-2">
              <span>{weather.name} 天气</span>
              <span className="text-base px-2 py-1 rounded bg-blue-100 text-blue-600">{weather.sys.country}</span>
            </h2>
            <div className="flex items-center gap-6 mb-4">
              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
                alt={weather.weather[0].description}
                className="w-24 h-24 drop-shadow-lg"
              />
              <span className="text-2xl font-semibold text-blue-800 capitalize">
                {weather.weather[0].description}
              </span>
            </div>
            <div className="flex flex-col gap-2 w-full text-center">
              <div className="text-xl font-medium text-gray-700">
                🌡️ 温度：<span className="font-bold text-orange-600">{weather.main.temp}°C</span>
              </div>
              <div className="text-lg text-gray-600">💧 湿度：{weather.main.humidity}%</div>
              <div className="text-lg text-gray-600">💨 风速：{weather.wind.speed} m/s</div>
              <div className="text-lg text-gray-600">🌅 日出：{new Date(weather.sys.sunrise * 1000).toLocaleTimeString()}</div>
              <div className="text-lg text-gray-600">🌇 日落：{new Date(weather.sys.sunset * 1000).toLocaleTimeString()}</div>
            </div>
          </div>
          {/* 地图展示 */}
          {weather.coord && (
            <MapView lat={weather.coord.lat} lon={weather.coord.lon} city={weather.name} weather={weather} />
          )}
        </>
      )}

      {historyWeather && (
        <div className="bg-purple-50 rounded-xl shadow-xl p-8 w-full max-w-md flex flex-col items-center animate-fade-in mt-6">
          <h2 className="text-2xl font-bold mb-4 text-purple-700 flex items-center gap-2">
            <span>{historyWeather.city} 历史天气</span>
            <span className="text-base px-2 py-1 rounded bg-purple-100 text-purple-600">{date}</span>
          </h2>
          <div className="flex items-center gap-6 mb-4">
            <img
              src={`https://openweathermap.org/img/wn/${historyWeather.current.weather[0].icon}@4x.png`}
              alt={historyWeather.current.weather[0].description}
              className="w-24 h-24 drop-shadow-lg"
            />
            <span className="text-2xl font-semibold text-purple-800 capitalize">
              {historyWeather.current.weather[0].description}
            </span>
          </div>
          <div className="flex flex-col gap-2 w-full text-center">
            <div className="text-xl font-medium text-gray-700">
              🌡️ 温度：<span className="font-bold text-orange-600">{historyWeather.current.temp}°C</span>
            </div>
            <div className="text-lg text-gray-600">💧 湿度：{historyWeather.current.humidity}%</div>
            <div className="text-lg text-gray-600">💨 风速：{historyWeather.current.wind_speed} m/s</div>
            <div className="text-lg text-gray-600">🌅 日出：{new Date(historyWeather.current.sunrise * 1000).toLocaleTimeString()}</div>
            <div className="text-lg text-gray-600">🌇 日落：{new Date(historyWeather.current.sunset * 1000).toLocaleTimeString()}</div>
          </div>
        </div>
      )}
      <footer className="mt-10 text-gray-500 text-sm">Powered by OpenWeatherMap</footer>

      <style jsx global>{`
        .animate-fade-in {
          animation: fadeIn 1s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
            aria-hidden
            src="/file.svg"
            alt="File icon"
            width={16}
            height={16}
          />
          Learn
        </a>
        <a
          className="flex items-center gap-2 hover:underline hover:underline-offset-4"
          href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            aria-hidden
            src="/window.svg"
            alt="Window icon"
            width={16}
            height={16}
          />
          Examples
        </a>
        <a
          className="flex items-center gap-2 hover:underline hover:underline-offset-4"
          href="https://nextjs.org?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            aria-hidden
            src="/globe.svg"
            alt="Globe icon"
            width={16}
            height={16}
          />
          Go to nextjs.org →
        </a>
      </footer>
    </div>
  );
}
