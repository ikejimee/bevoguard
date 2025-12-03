import React, { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat/dist/leaflet-heat.js";

const MAPTILER_KEY = "gA47XBoZMf56NLVt7TsI";

export default function HeatMapView() {
  useEffect(() => {
    const map = L.map("heatmap", {
      center: [30.2672, -97.7431],
      zoom: 12,
    });

    L.tileLayer(
      `https://api.maptiler.com/maps/basic/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`,
      {
        attribution: "&copy; OpenStreetMap contributors & MapTiler",
      }
    ).addTo(map);

    async function loadHeatData() {
      try {
        console.log("📡 Fetching locations API...");
        const res = await fetch("https://api.bevoguard.me/locations?per_page=300");
        const json = await res.json();

        const items = json.items || json.data || [];
        console.log("📌 Locations loaded:", items.length);

        const cache = {};
        const points = [];

        for (const loc of items) {
          if (!loc.name) continue;

          const query = `${loc.name}, Austin, TX`;

          if (!cache[query]) {
            const geoUrl = `https://api.maptiler.com/geocoding/${encodeURIComponent(
              query
            )}.json?key=${MAPTILER_KEY}`;

            console.log("📍 Geocoding:", query);

            const geoRes = await fetch(geoUrl);
            const geo = await geoRes.json();

            if (!geo.features?.length) {
              console.warn("⚠️ No geocode result for:", query);
              continue;
            }

            const [lng, lat] = geo.features[0].geometry.coordinates;
            cache[query] = { lat, lng };
          }

          const { lat, lng } = cache[query];

          // backend uses safety_score 0-100
          const intensity = loc.safety_score
            ? 1 - loc.safety_score / 100
            : 0.5;

          points.push([lat, lng, intensity]);
        }

        console.log("🔥 Final heat points:", points.length);

        if (points.length === 0) {
          console.warn("⚠️ No heatmap points to plot.");
          return;
        }

        L.heatLayer(points, {
          radius: 45,
          blur: 30,
          maxZoom: 17,
          minOpacity: 0.5,
          gradient: {
            0.2: "#8A2BE2",
            0.4: "#FF00FF",
            0.6: "#FF1493",
            1.0: "#FF4500",
          },
        }).addTo(map);
      } catch (err) {
        console.error("💥 Heatmap error:", err);
      }
    }

    loadHeatData();
    return () => map.remove();
  }, []);

  return (
    <div
      id="heatmap"
      style={{
        height: "450px",
        width: "100%",
        borderRadius: "10px",
        marginBottom: "2rem",
        boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
      }}
    ></div>
  );
}
