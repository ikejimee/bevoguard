import React, { useEffect, useState } from "react";

function SatelliteImageView({ location }) {
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    async function fetchImage() {
      try {
        // Geocoding
        const geoUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          location + ", Texas"
        )}`;
        const res = await fetch(geoUrl);
        const data = await res.json();
        if (!data.length) return;

        const { lat, lon } = data[0];

        // Satellite Image
        const yandexUrl = `https://static-maps.yandex.ru/1.x/?ll=${lon},${lat}&z=13&l=sat&size=600,400`;
        setImageUrl(yandexUrl);
      } catch (err) {
        console.error("💥 Error loading satellite:", err);
      }
    }

    fetchImage();
  }, [location]);

  return (
    <div style={{ textAlign: "center", marginBottom: "1rem" }}>
      <h5>Satellite View — {location}</h5>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`Satellite of ${location}`}
          style={{
            borderRadius: "10px",
            width: "100%",
            maxWidth: "600px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
          }}
        />
      ) : (
        <p>Loading satellite view...</p>
      )}
    </div>
  );
}

export default SatelliteImageView;
