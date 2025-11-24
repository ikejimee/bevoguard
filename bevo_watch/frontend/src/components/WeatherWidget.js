import React, { useEffect, useState } from "react";

const MAPTILER_KEY = "gA47XBoZMf56NLVt7TsI";

function normalizeDate(input) {
  if (!input) return null;
  if (input.includes("T")) return new Date(input);
  const cleaned = input.replace(/\s+/g, " ").trim();
  const [month, day, rest] = cleaned.split("/");
  if (!rest) return null;
  const [year, time] = rest.trim().split(" ");
  return new Date(`${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T${time || "00:00"}:00`);
}

export default function WeatherWidget({ location, date }) {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchWeather() {
      try {
        if (!location || !date) {
          setError("Missing location or date.");
          return;
        }

        const parsedDate = normalizeDate(date);
        if (!parsedDate) {
          setError("Invalid date format.");
          return;
        }

        // 1️⃣ Get coordinates from MapTiler
        const geoUrl = `https://api.maptiler.com/geocoding/${encodeURIComponent(
          location + ", Texas"
        )}.json?key=${MAPTILER_KEY}`;
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        if (!geoData.features?.length) {
          setError("Could not geocode location.");
          return;
        }

        const [lng, lat] = geoData.features[0].geometry.coordinates;

        // 2️⃣ Format date for Open-Meteo
        const dateStr = parsedDate.toLocaleDateString("en-CA", {
          timeZone: "America/Chicago",
        });
        const hour = parsedDate.getHours();

        // 3️⃣ Fetch weather data
        const weatherUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}&start_date=${dateStr}&end_date=${dateStr}&hourly=temperature_2m,weathercode&timezone=America/Chicago`;
        const res = await fetch(weatherUrl);
        const data = await res.json();

        if (data?.hourly?.temperature_2m?.length) {
          const idx = data.hourly.time.findIndex((t) =>
            t.includes(`T${String(hour).padStart(2, "0")}:`)
          );
          const finalIndex = idx >= 0 ? idx : Math.floor(data.hourly.temperature_2m.length / 2);
          setWeather({
            temp: data.hourly.temperature_2m[finalIndex],
            code: data.hourly.weathercode[finalIndex],
            time: data.hourly.time[finalIndex],
          });
        } else {
          setError("No weather data found for this date.");
        }
      } catch (err) {
        console.error("💥 Error fetching weather:", err);
        setError("Weather fetch failed.");
      }
    }

    fetchWeather();
  }, [location, date]);

  if (error)
    return (
      <div
        style={{
          background: "#fff3cd",
          border: "1px solid #ffeeba",
          color: "#856404",
          borderRadius: 8,
          padding: "0.75rem",
          textAlign: "center",
          width: 260,
        }}
      >
        ⚠️ {error}
      </div>
    );

  if (!weather) return <p>Loading weather for {location}...</p>;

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
        width: "260px",
        textAlign: "center",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
      }}
    >
      <h6 style={{ marginBottom: "0.5rem" }}>
        {location.toUpperCase()} —{" "}
        {new Date(weather.time).toLocaleString("en-US", {
          dateStyle: "medium",
          timeStyle: "short",
        })}
      </h6>
  
      <p style={{ fontSize: "0.9rem", color: "#555", marginTop: "-0.5rem" }}>
        Incident Date: {new Date(date).toLocaleDateString("en-US")}
      </p>
  
      <div style={{ fontSize: "2rem" }}>{info.emoji}</div>
  
      {/* ✅ Celsius + Fahrenheit */}
      <p style={{ margin: 0 }}>
        <strong>{weather.temp.toFixed(1)}°C</strong> /{" "}
        <strong>{((weather.temp * 9) / 5 + 32).toFixed(1)}°F</strong>
        {" — "}
        {info.text}
      </p>
    </div>
  );  
}
