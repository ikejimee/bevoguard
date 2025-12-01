import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const MAPTILER_KEY = "gA47XBoZMf56NLVt7TsI";

function normalizeLocation(str) {
  return (str || "")
    .toLowerCase()
    .replace(/^(blk|block)\s*/gi, "")
    .replace(/^\d+\s*(block)?/gi, "")
    .replace(/building|hall|gym|residence|dorm|street|st|avenue|ave|road|rd|blvd|drive|dr|ct|court/gi, "")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
}

export default function SatelliteImageView({ location }) {
  const mapRef = useRef(null);

  useEffect(() => {
    async function init() {
      if (!location) return;

      // Normalize the location the same way as Locations + Heatmap
      const cleaned = normalizeLocation(location);
      const query = `${cleaned}, Austin, TX`;

      const geoUrl = `https://api.maptiler.com/geocoding/${encodeURIComponent(
        query
      )}.json?key=${MAPTILER_KEY}`;

      const geo = await fetch(geoUrl).then(r => r.json());

      if (!geo.features || geo.features.length === 0) {
        console.warn("❗ No geocode match for:", location, "→", query);
        return;
      }

      const [lng, lat] = geo.features[0].center;

      if (mapRef.current) mapRef.current.remove();

      mapRef.current = L.map("satellite-mini-map", {
        center: [lat, lng],
        zoom: 17,
        zoomControl: false,
      });

      L.tileLayer(
        `https://api.maptiler.com/maps/hybrid/{z}/{x}/{y}.jpg?key=${MAPTILER_KEY}`,
        { attribution: "&copy; MapTiler" }
      ).addTo(mapRef.current);

      L.marker([lat, lng]).addTo(mapRef.current);
    }

    init();
    return () => mapRef.current?.remove();
  }, [location]);

  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <h5>Satellite View — {location}</h5>
      <div
        id="satellite-mini-map"
        style={{
          height: "300px",
          width: "100%",
          borderRadius: "10px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
        }}
      ></div>
    </div>
  );
}
