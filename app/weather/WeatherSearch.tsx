"use client";

import { useState } from "react";
import styles from "./weather.module.css";

type Weather = {
  city: string;
  country: string;
  temperature: number;
  humidity: number;
  wind: number;
  code: number;
};

function getCondition(code: number) {
  if (code === 0) return { text: "Clear sky", icon: "☀️" };
  if (code <= 2) return { text: "Partly cloudy", icon: "⛅" };
  if (code === 3) return { text: "Cloudy", icon: "☁️" };
  if (code <= 48) return { text: "Fog", icon: "🌫️" };
  if (code <= 57) return { text: "Drizzle", icon: "🌦️" };
  if (code <= 67) return { text: "Rain", icon: "🌧️" };
  if (code <= 77) return { text: "Snow", icon: "❄️" };
  if (code <= 82) return { text: "Rain showers", icon: "🌦️" };
  if (code <= 86) return { text: "Snow showers", icon: "🌨️" };
  return { text: "Thunderstorm", icon: "⛈️" };
}

export default function WeatherSearch() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [canRetry, setCanRetry] = useState(false);

  async function getWeather() {
    const name = city.trim();
    if (name === "") {
      setError("Please enter a city name.");
      setWeather(null);
      setCanRetry(false);
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);
    setCanRetry(false);

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`
      );
      if (!geoRes.ok) throw new Error("API error");
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError(`City "${name}" not found. Please check the spelling.`);
        return;
      }

      const place = geoData.results[0];

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
      );
      if (!weatherRes.ok) throw new Error("API error");
      const weatherData = await weatherRes.json();

      setWeather({
        city: place.name,
        country: place.country,
        temperature: Math.round(weatherData.current.temperature_2m),
        humidity: weatherData.current.relative_humidity_2m,
        wind: Math.round(weatherData.current.wind_speed_10m),
        code: weatherData.current.weather_code,
      });
    } catch {
      setError("Could not get weather data. Please check your connection and try again.");
      setCanRetry(true);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    getWeather();
  }

  const condition = weather ? getCondition(weather.code) : null;

  return (
    <div>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          className={styles.input}
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button className={styles.button} type="submit" disabled={loading}>
          Search
        </button>
      </form>

      {loading && <p className={styles.loading}>Loading weather...</p>}

      {error && (
        <div className={styles.error}>
          <p>{error}</p>
          {canRetry && (
            <button className={styles.button} onClick={getWeather}>
              Retry
            </button>
          )}
        </div>
      )}

      {weather && condition && (
        <div className={styles.card}>
          <div className={styles.icon}>{condition.icon}</div>
          <h2>
            {weather.city}, {weather.country}
          </h2>
          <p className={styles.temp}>{weather.temperature}°C</p>
          <p>{condition.text}</p>
          <p>Humidity {weather.humidity}% | Wind {weather.wind} km/h</p>
        </div>
      )}
    </div>
  );
}
