"use client";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";

// 修复默认图标不显示问题
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

import type { WeatherData } from "../types/weather";

export default function MapView({ lat, lon, city, weather }: { lat: number; lon: number; city: string; weather?: WeatherData }) {
  useEffect(() => {
    // MapView 在客户端渲染；Leaflet CSS 已在全局 layout 中导入
  }, []);

  return (
    <div className="w-full max-w-md h-80 rounded-xl overflow-hidden shadow-lg mt-6 animate-fade-in">
      <MapContainer center={[lat, lon]} zoom={11} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[lat, lon]}>
          <Popup>
            <div>
              <div className="font-bold">{city}</div>
              {weather && (
                <div>
                  <div>天气：{weather.weather[0].description}</div>
                  <div>温度：{weather.main.temp}°C</div>
                </div>
              )}
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
