import React, { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const MAPTILER_KEY = "gA47XBoZMf56NLVt7TsI";

function MapView() {
  useEffect(() => {
    // Initialize map centered on Austin
    const map = L.map("map", {
      center: [30.2672, -97.7431],
      zoom: 15,
    });

    // Add MapTiler base map
    L.tileLayer(
      `https://api.maptiler.com/maps/basic/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`,
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors & MapTiler',
      }
    ).addTo(map);

    const markers = L.layerGroup().addTo(map);

    // Blue map pin icon
    const customIcon = L.icon({
      iconUrl: "https://cdn-icons-png.flaticon.com/512/447/447031.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -28],
    });

    // Load and geocode first location from temp.json
    async function loadData() {
      try {
        console.log("📡 Fetching local temp.json...");
        const response = await fetch("/temp.json");
        const data = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
          console.warn("⚠️ No data found in temp.json");
          return;
        }

        const firstEntry = data[0];
        const locationName = firstEntry.location;

        // Fallback location
        if (!locationName || locationName.trim() === "") {
          console.warn("⚠️ Missing location field — defaulting to Austin, TX");

          L.marker([30.2672, -97.7431], { icon: customIcon })
            .addTo(markers)
            .bindPopup(
              `<strong>Location confidential or not provided.</strong><br/>
              (Defaulted to Austin, TX)`
            )
            .openPopup();

          map.flyTo([30.2672, -97.7431], 13, { animate: true, duration: 1.5 });
          return;
        }

        console.log(`🧭 Geocoding location: ${locationName}...`);

        // Fuzzy matching
        const query = `${locationName}, Texas`;
        const geocodeUrl = `https://api.maptiler.com/geocoding/${encodeURIComponent(
          query
        )}.json?key=${MAPTILER_KEY}&country=US&bbox=-106,25,-93,37&autocomplete=true`;

        const geoRes = await fetch(geocodeUrl);
        const geoData = await geoRes.json();

        if (geoData.features && geoData.features.length > 0) {
          const [lng, lat] = geoData.features[0].geometry.coordinates;

          L.marker([lat, lng], { icon: customIcon })
            .addTo(markers)
            .bindPopup(`<strong>${locationName}</strong>`)
            .openPopup();

          // Smooth zoom into location
          map.flyTo([lat, lng], 16, {
            animate: true,
            duration: 1.5,
          });
        } else {
          console.warn(`❌ No coordinates found for: ${locationName}`);

          // Fallback if geocoding fails
          L.marker([30.2672, -97.7431], { icon: customIcon })
            .addTo(markers)
            .bindPopup(
              `<strong>Location could not be determined.</strong><br/>
              (Defaulted to Austin, TX)`
            )
            .openPopup();

          map.flyTo([30.2672, -97.7431], 13, { animate: true, duration: 1.5 });
        }
      } catch (err) {
        console.error("Error loading or geocoding data:", err);
      }
    }

    loadData();

    return () => map.remove();
  }, []);

  return (
    <div
      id="map"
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

export default MapView;
