import React, { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const MAPTILER_KEY = "gA47XBoZMf56NLVt7TsI";

function MapView({ locationName }) {

  useEffect(() => {
    const map = L.map("map", {
      center: [30.2672, -97.7431],
      zoom: 13,
    });

    L.tileLayer(
      `https://api.maptiler.com/maps/basic/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`,
      {
        attribution: '&copy; OpenStreetMap contributors & MapTiler',
      }
    ).addTo(map);

    const markerLayer = L.layerGroup().addTo(map);

    const icon = L.icon({
      iconUrl: "https://cdn-icons-png.flaticon.com/512/447/447031.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -28]
    });

    async function go() {
      if (!locationName) return;

      const query = `${locationName}, Austin, Texas`;
      const url = `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${MAPTILER_KEY}`;

      const geo = await fetch(url).then(r => r.json());
      if (!geo.features || geo.features.length === 0) return;

      const [lng, lat] = geo.features[0].geometry.coordinates;

      const marker = L.marker([lat, lng], { icon })
        .addTo(markerLayer)
        .bindPopup(`<strong>${locationName}</strong>`);

      // 🔥 THE REAL FIX — WAIT UNTIL MAP SIZE EXISTS
      function safeFlyTo() {
        // MapPane must exist and have _leaflet_pos
        if (!map._mapPane || !map._mapPane._leaflet_pos) {
          console.log("⏳ Waiting for map to become measurable...");
          return setTimeout(safeFlyTo, 80);
        }

        map.flyTo([lat, lng], 17, {
          animate: true,
          duration: 1.2
        });

        setTimeout(() => marker.openPopup(), 900);
      }

      // Ensure Leaflet recalculates sizes
      setTimeout(() => {
        map.invalidateSize();
        safeFlyTo(); // call safe flyTo AFTER invalidateSize
      }, 120);
    }

    go();

    return () => map.remove();
  }, [locationName]);

  return (
    <div id="map" style={{
      height: "450px",
      width: "100%",
      borderRadius: "10px",
      boxShadow: "0 2px 10px rgba(0,0,0,0.2)"
    }}></div>
  );
}

export default MapView;
