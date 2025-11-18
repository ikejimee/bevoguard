import React, { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat/dist/leaflet-heat.js";

const MAPTILER_KEY = "gA47XBoZMf56NLVt7TsI";

function HeatMapView() {
  useEffect(() => {
    // Initialize map centered on Austin, TX
    const map = L.map("heatmap", {
      center: [30.2672, -97.7431],
      zoom: 10,
    });

    // Add light base map
    L.tileLayer(
      `https://api.maptiler.com/maps/basic/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`,
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors & MapTiler',
      }
    ).addTo(map);

    // Fetch and plot data
    async function loadHeatData() {
      try {
        console.log("📡 Fetching local temp.json...");
        const res = await fetch("/temp.json");
        const data = await res.json();

        if (!Array.isArray(data) || data.length === 0) {
          console.warn("⚠️ No data found in temp.json");
          return;
        }

        const heatPoints = [];

        for (const item of data) {
          const locationName = item.location || item.city || item.place;
          if (!locationName) continue;

          const query = `${locationName}, Texas`;
          const geocodeUrl = `https://api.maptiler.com/geocoding/${encodeURIComponent(
            query
          )}.json?key=${MAPTILER_KEY}&country=US&bbox=-106,25,-93,37&autocomplete=true`;

          const geoRes = await fetch(geocodeUrl);
          const geoData = await geoRes.json();

          if (geoData.features && geoData.features.length > 0) {
            const [lng, lat] = geoData.features[0].geometry.coordinates;

            // Adjust intensity based on severity if available
            const intensity = item.severity
              ? Math.min(item.severity / 10, 1.0)
              : 0.5;

            heatPoints.push([lat, lng, intensity]);
          }
        }

        console.log(`🔥 Loaded ${heatPoints.length} heat points`);

        if (heatPoints.length === 0) {
          L.popup()
            .setLatLng([30.2672, -97.7431])
            .setContent("No event coordinates available — location confidential.")
            .openOn(map);
          return;
        }

        // Add vivid, darker heat layer
        L.heatLayer(heatPoints, {
          radius: 45,
          blur: 25,
          maxZoom: 17,
          max: 1.0,
          minOpacity: 0.6,
          gradient: {
            0.1: "#4B0082",
            0.3: "#8A2BE2",
            0.5: "#FF00FF",
            0.7: "#FF1493",
            1.0: "#FF4500",
          },
        }).addTo(map);
      } catch (err) {
        console.error("💥 Error loading or geocoding data:", err);
      }
    }

    loadHeatData();

    // Cleanup map on component unmount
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

export default HeatMapView;
