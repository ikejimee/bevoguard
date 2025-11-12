import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function ResourcesMedia() {
  const [resources, setResources] = useState([]);
  const { id } = useParams();

  useEffect(() => {
    async function loadResources() {
      try {
        const res = await fetch("/tempres.json");
        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0) return;

        console.log("Loaded data:", data);
        console.log("Current ID from URL:", id);

        // Normalize numeric IDs (e.g., "1" → "res_001")
        let normalizedId = id;
        if (!id.startsWith("res_")) {
          const num = parseInt(id, 10);
          normalizedId = `res_${num.toString().padStart(3, "0")}`;
        }

        console.log("Normalized ID:", normalizedId);

        const mainResource = data.find((r) => r.id === normalizedId);
        if (!mainResource) {
          console.warn("No matching resource found for:", normalizedId);
          return;
        }

        // --- Strict Filtering Logic ---
        // 1️⃣ Same source only
        let related = data.filter(
          (r) => r.id !== mainResource.id && r.source === mainResource.source
        );

        // 2️⃣ If no same-source found, fallback to strong keyword match
        if (related.length === 0) {
          const titleWords = (mainResource.title || "")
            .toLowerCase()
            .split(/\W+/)
            .filter(
              (w) =>
                w.length > 3 &&
                !["report", "safety", "update", "disaster", "fire"].includes(w)
            );

          // Require at least *two* overlapping words to count as "related"
          related = data.filter((r) => {
            if (r.id === mainResource.id) return false;
            const rWords = (r.title || "").toLowerCase().split(/\W+/);
            const overlap = titleWords.filter((w) => rWords.includes(w));
            return overlap.length >= 2;
          });
        }

        console.log("✅ Related resources:", related);
        setResources(related);
      } catch (err) {
        console.error("Error loading related resources:", err);
      }
    }

    loadResources();
  }, [id]);

  return (
    <div className="container mt-4">
      <h4>📰 Resource Media (Article Snapshots + QR Codes)</h4>
      <p>
        Each resource below includes a link preview generated automatically
        from its source URL, along with a QR code for mobile access.
      </p>

      <div className="row">
        {resources.length === 0 && (
          <p style={{ color: "#888", fontStyle: "italic" }}>
            No related media found for this resource.
          </p>
        )}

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
