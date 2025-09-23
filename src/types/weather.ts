export interface WeatherData {
  name: string;
  sys: {
    country: string;
    sunrise: number;
    sunset: number;
  };
  weather: { description: string; icon: string }[];
  main: { temp: number; humidity: number };
  wind: { speed: number };
  coord?: { lat: number; lon: number };
}

export interface HistoryWeather {
  city?: string;
  current: {
    weather: { description: string; icon: string }[];
    temp: number;
    humidity: number;
    wind_speed: number;
    sunrise: number;
    sunset: number;
  };
}
