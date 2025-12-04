import { useEffect, useRef, useId } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const MAPTILER_KEY = "gA47XBoZMf56NLVt7TsI";

function normalizeAddress(raw) {
  if (!raw) return "University of Texas at Austin";
  const upper = raw.trim().toUpperCase();

  const keywordMap = [
    { key: "UNIVERSITY", suffix: "AVE" },
    { key: "DEAN", suffix: "AVE" },
    { key: "GUADALUPE", suffix: "ST" },
    { key: "RIO GRANDE", suffix: "ST" },
    { key: "LAVACA", suffix: "ST" },
    { key: "COMAL", suffix: "ST" },
    { key: "RED RIVER", suffix: "ST" },
    { key: "SAN JACINTO", suffix: "BLVD" },
    { key: "SPEEDWAY", suffix: "" },
    {key: "CLYDE", suffix: "Littlefield Dr"}
  ];

  for (const item of keywordMap) {
    if (upper.includes(item.key)) {
      const alreadyHasSuffix = /\b(ST|AVE|BLVD|DR|RD|LN|WAY)\b/.test(upper);
      if (alreadyHasSuffix) return raw;
      return raw + (item.suffix ? ` ${item.suffix}` : "");
    }
  }

  return raw + " ST";
}

export default function SatelliteImageView({ location }) {
  const mapRef = useRef(null);
  const uniqueId = useId(); // 🔥 unique per component instance
  const containerId = `sat-map-${uniqueId.replace(/:/g, "-")}`;

  useEffect(() => {
    async function loadMap() {
      if (!location) return;

      const normalized = normalizeAddress(location);
      console.log("🛰 Normalized:", normalized);

      const geoUrl = `https://api.maptiler.com/geocoding/${encodeURIComponent(
        normalized + ", Austin, TX"
      )}.json?key=${MAPTILER_KEY}`;

      const geo = await fetch(geoUrl).then((r) => r.json());
      if (!geo.features || geo.features.length === 0) return;

      const [lng, lat] = geo.features[0].center;

      // REMOVE previous map instance if it exists
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      // CREATE NEW MAP
      mapRef.current = L.map(containerId, {
        center: [lat, lng],
        zoom: 17,
        zoomControl: true
      });

      L.tileLayer(
        `https://api.maptiler.com/maps/hybrid/{z}/{x}/{y}.jpg?key=${MAPTILER_KEY}`,
        { attribution: "&copy; MapTiler" }
      ).addTo(mapRef.current);

      L.marker([lat, lng]).addTo(mapRef.current);
    }

    loadMap();
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [location]);

  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <h5>Satellite View — {location}</h5>

      <div
        id={containerId}   // 🔥 UNIQUE EVERY TIME — FIXES THE ERROR FOREVER
        style={{
          height: "300px",
          width: "100%",
          borderRadius: "10px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.3)"
        }}
      ></div>
    </div>
  );
}
