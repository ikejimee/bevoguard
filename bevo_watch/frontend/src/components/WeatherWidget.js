import React, { useEffect, useState } from "react";

const MAPTILER_KEY = "gA47XBoZMf56NLVt7TsI"; // used for geocoding city -> lat/lon

function WeatherWidget({ location }) {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    async function fetchWeather() {
      try {
        // Geocoding
        const geoUrl = `https://api.maptiler.com/geocoding/${encodeURIComponent(
          location + ", Texas"
        )}.json?key=${MAPTILER_KEY}`;
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        if (!geoData.features?.length) {
          console.warn("No coordinates found for", location);
          return;
        }

        const [lng, lat] = geoData.features[0].geometry.coordinates;

        // Weather
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weathercode`;
        const res = await fetch(weatherUrl);
        const data = await res.json();

        if (data?.current) {
          setWeather({
            temp: data.current.temperature_2m,
            code: data.current.weathercode,
          });
        }
      } catch (err) {
        console.error("💥 Error fetching weather:", err);
      }
    }

    fetchWeather();
  }, [location]);

  if (!weather) {
    return <p>Loading weather for {location}...</p>;
  }

  // Icon Mapping
  const codeMap = {
    0: { text: "Clear", emoji: "☀️" },
    1: { text: "Mainly Clear", emoji: "🌤️" },
    2: { text: "Partly Cloudy", emoji: "⛅" },
    3: { text: "Overcast", emoji: "☁️" },
    45: { text: "Fog", emoji: "🌫️" },
    48: { text: "Rime Fog", emoji: "🌁" },
    51: { text: "Light Drizzle", emoji: "🌦️" },
    61: { text: "Rain", emoji: "🌧️" },
    71: { text: "Snow", emoji: "❄️" },
    95: { text: "Thunderstorm", emoji: "⛈️" },
  };
  const info = codeMap[weather.code] || { text: "Unknown", emoji: "🌍" };

  return (
    <div
      style={{
        background: "#f8f9fa",
        borderRadius: "10px",
        padding: "1rem",
        marginTop: "0.5rem",
        width: "250px",
        textAlign: "center",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
      }}
    >
      <h6>{location} Weather</h6>
      <div style={{ fontSize: "2rem" }}>{info.emoji}</div>
      <p style={{ margin: 0 }}>
        <strong>{weather.temp}°C</strong> — {info.text}
      </p>
    </div>
  );
}

export default WeatherWidget;
