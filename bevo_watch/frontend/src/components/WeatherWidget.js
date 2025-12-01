import React, { useEffect, useState } from "react";

const MAPTILER_KEY = "gA47XBoZMf56NLVt7TsI";

function combineDateTime(date, time) {
  if (!date) return null;

  // If already ISO date
  if (date.includes("T")) return new Date(date);

  // Normalize MM/DD/YYYY → YYYY-MM-DD
  if (date.includes("/")) {
    const [m, d, y] = date.split("/");
    date = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }

  // Handle time
  if (!time) return new Date(`${date}T12:00:00`);

  let hh = "12", mm = "00", ss = "00";

  if (/^\d{4}$/.test(time)) {
    hh = time.slice(0, 2);
    mm = time.slice(2, 4);
  } else if (/^\d{6}$/.test(time)) {
    hh = time.slice(0, 2);
    mm = time.slice(2, 4);
    ss = time.slice(4, 6);
  }

  return new Date(`${date}T${hh}:${mm}:${ss}`);
}

export default function WeatherWidget({ location, date, time }) {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function go() {
      if (!location || !date) {
        setWeather(null);
        return;
      }

      const parsedDate = combineDateTime(date, time);
      if (!parsedDate || isNaN(parsedDate)) {
        setError("Invalid date format.");
        return;
      }

      // Geocode using MapTiler
      const geoUrl = `https://api.maptiler.com/geocoding/${encodeURIComponent(
        location + ", Austin, Texas"
      )}.json?key=${MAPTILER_KEY}`;

      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json();
      if (!geoData.features?.length) {
        setError("Could not find coordinates.");
        return;
      }

      const [lng, lat] = geoData.features[0].geometry.coordinates;

      // Weather date
      const dateStr = parsedDate.toISOString().split("T")[0];
      const hour = parsedDate.getHours();

      // Fetch weather
      const wxUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}&start_date=${dateStr}&end_date=${dateStr}&hourly=temperature_2m,weathercode&timezone=America/Chicago`;

      const wxRes = await fetch(wxUrl);
      const wxData = await wxRes.json();

      if (!wxData?.hourly?.temperature_2m) {
        setError("No weather data found.");
        return;
      }

      const index = wxData.hourly.time.findIndex(t =>
        t.includes(`T${String(hour).padStart(2, "0")}:`)
      );

      const finalIndex = index >= 0 ? index : 0;

      setWeather({
        temp: wxData.hourly.temperature_2m[finalIndex],
        code: wxData.hourly.weathercode[finalIndex],
        time: wxData.hourly.time[finalIndex]
      });
      setError(null);
    }

    go();
  }, [location, date, time]);

  if (error)
    return (
      <div style={{ background: "#fff3cd", padding: "1rem", borderRadius: 8 }}>
        ⚠️ {error}
      </div>
    );

  if (!weather) return <p>Loading event details…</p>;

  return (
    <div
      style={{
        background: "#f8f9fa",
        padding: "1rem",
        borderRadius: "10px",
        width: "260px",
      }}
    >
      <h6>Weather at incident time</h6>
      <p>
        <strong>{weather.temp.toFixed(1)}°C</strong>
      </p>
    </div>
  );
}
