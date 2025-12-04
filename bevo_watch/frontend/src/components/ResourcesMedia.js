import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

export default function ResourcesMedia() {
  const { id } = useParams();
  const [resource, setResource] = useState(null);

  // 🔥 Helper to fetch all pages of API
  async function fetchAllPages(baseUrl) {
    let page = 1;
    let allItems = [];

    while (true) {
      console.log(`📡 Fetching page ${page}...`);

      const res = await fetch(`${baseUrl}?page=${page}`);
      const data = await res.json();

      if (!data.items || data.items.length === 0) {
        console.log("❌ No items returned on this page, stopping.");
        break;
      }

      allItems = [...allItems, ...data.items];

      if (!data.pagination?.has_next) {
        console.log("✅ No more pages left.");
        break;
      }

      page++;
    }

    console.log("📦 TOTAL RESOURCES LOADED:", allItems.length);
    return allItems;
  }

  useEffect(() => {
    async function loadResource() {
      try {
        console.log("🔍 Starting resource lookup for ID:", id);

        const resourcesArray = await fetchAllPages(
          "https://api.bevoguard.me/resources"
        );

        const numericId = parseInt(id, 10);
        console.log("Converted numeric ID:", numericId);

        const match = resourcesArray.find((r) => r.id === numericId);

        if (!match) {
          console.warn("⚠️ No matching resource found:", numericId);
          setResource(null);
          return;
        }

        console.log("✅ MATCH FOUND:", match);
        setResource(match);
      } catch (err) {
        console.error("❌ Error loading resources:", err);
      }
    }

    loadResource();
  }, [id]);

  if (!resource) {
    return (
      <div className="container mt-4">
        <h4>Resource Media</h4>
        <p style={{ color: "#888", fontStyle: "italic" }}>
          Resource not found.
        </p>
      </div>
    );
  }

  // Build preview + QR
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(
    resource.link
  )}&size=180x180`;

  const snapshotApi = `https://api.microlink.io?url=${encodeURIComponent(
    resource.link
  )}&screenshot=true&meta=false&embed=screenshot.url`;

  // Extract 2-sentence summary
  const desc = resource.description || "";
  const summary =
    desc
      .split(".")
      .filter((s) => s.trim().length > 3)
      .slice(0, 2)
      .join(". ") + ".";

  return (
    <div className="container mt-4">
      <h4>📄 Resource Media (Snapshot + QR Code)</h4>

      <div
        style={{
          border: "1px solid #ccc",
          padding: "1rem",
          borderRadius: "12px",
          maxWidth: "700px",
          margin: "1rem auto",
          background: "white",
        }}
      >
        <h5 style={{ textAlign: "center", fontWeight: 600 }}>
          {resource.title}
        </h5>

        <p style={{ textAlign: "center", fontSize: "0.9rem", color: "#666" }}>
          {resource.source} —{" "}
          {resource.published
            ? new Date(resource.published).toLocaleDateString()
            : "Unknown date"}
        </p>

        {/* 🔹 Two-sentence summary */}
        <p style={{ fontSize: "0.95rem", lineHeight: "1.4" }}>{summary}</p>

        {/* 🔹 Snapshot */}
        <img
          src={snapshotApi}
          alt="snapshot"
          style={{
            width: "100%",
            height: "250px",
            objectFit: "cover",
            borderRadius: "8px",
            marginBottom: "1rem",
          }}
        />

        {/* 🔹 QR Code */}
        <img
          src={qrUrl}
          alt="QR"
          style={{
            width: "140px",
            height: "140px",
            display: "block",
            margin: "0 auto",
            marginBottom: "1rem",
            borderRadius: "8px",
          }}
        />

        <a
          href={resource.link}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "block",
            textAlign: "center",
            fontSize: "1rem",
            fontWeight: 500,
            color: "#0d6efd",
            textDecoration: "none",
          }}
        >
          🔗 View Full Article
        </a>
      </div>
    </div>
  );
}
