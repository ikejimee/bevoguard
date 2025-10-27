import React, { useEffect, useState } from "react";

function ResourcesMedia() {
  const [resources, setResources] = useState([]);

  useEffect(() => {
    async function loadResources() {
      try {
        const res = await fetch("/tempres.json");
        const data = await res.json();

        if (!Array.isArray(data) || data.length === 0) {
          return;
        }

        setResources(data);
      } catch (err) {
        console.error("Error loading JSON file:", err);
      }
    }

    loadResources();
  }, []);

  return (
    <div className="container mt-4">
      <h4>📰 Resource Media (Article Snapshots + QR Codes)</h4>
      <p>
        Each resource below includes a link preview generated automatically
        from its source URL, along with a QR code for mobile access.
      </p>

      <div className="row">
        {resources.map((r, i) => {
          const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(
            r.url
          )}&size=150x150`;

          const previewImg = `https://api.microlink.io?url=${encodeURIComponent(
            r.url
          )}&screenshot=true&meta=false&embed=screenshot.url`;

          return (
            <div key={i} className="col-md-6 mb-4">
              <div
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "10px",
                  padding: "1rem",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                  backgroundColor: "#fff",
                }}
              >
                <h6 style={{ fontWeight: "600", textAlign: "center" }}>
                  {r.title.length > 80
                    ? r.title.substring(0, 80) + "..."
                    : r.title}
                </h6>

                <p style={{ fontSize: "0.85rem", color: "#666" }}>
                  {r.source} —{" "}
                  {r.published
                    ? new Date(r.published).toLocaleDateString()
                    : "N/A"}
                </p>

                <img
                  src={previewImg}
                  alt={`Preview for ${r.title}`}
                  style={{
                    width: "100%",
                    height: "200px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    marginBottom: "0.8rem",
                  }}
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />

                {/* 🔳 QR Code */}
                <img
                  src={qrUrl}
                  alt={`QR for ${r.title}`}
                  style={{
                    width: "120px",
                    height: "120px",
                    margin: "0.5rem auto",
                    display: "block",
                    borderRadius: "6px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                  }}
                />

                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: "0.9rem",
                    fontWeight: "500",
                    color: "#0d6efd",
                    textDecoration: "none",
                    display: "block",
                    textAlign: "center",
                    marginTop: "0.3rem",
                  }}
                >
                  🔗 View Full Article
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ResourcesMedia;
