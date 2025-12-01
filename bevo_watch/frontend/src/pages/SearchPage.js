import React, { useState } from "react";
import "../styles/SearchPage.css";

const baseURL = "https://api.bevoguard.me/api/search";

const SearchPage = () => {
  const [searchInput, setSearchInput] = useState("");
  const [results, setResults] = useState({
    events: { items: [], total_items: 0 },
    locations: { items: [], total_items: 0 },
    resources: { items: [], total_items: 0 },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    const query = searchInput.trim();
    if (!query) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${baseURL}?q=${encodeURIComponent(query)}&page=1&per_page=10`);
      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }
      const data = await response.json();
      setResults({
        events: data.sections.events || { items: [], total_items: 0 },
        locations: data.sections.locations || { items: [], total_items: 0 },
        resources: data.sections.resources || { items: [], total_items: 0 },
      });
    } catch (err) {
      console.error("Fetch failed:", err);
      setError("Something went wrong while fetching results.");
      setResults({
        events: { items: [], total_items: 0 },
        locations: { items: [], total_items: 0 },
        resources: { items: [], total_items: 0 },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      <h1>Search</h1>
      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {loading && <p>Loading results...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <div className="results">
          <h2>Events ({results.events.total_items})</h2>
          {results.events.items.map((item) => (
            <div key={item.id} className="card">
              <p><strong>Type:</strong> {item.type}</p>
              <p><strong>Date:</strong> {item.date}</p>
              <p><strong>Severity:</strong> {item.severity}</p>
              <p><strong>Status:</strong> {item.status}</p>
            </div>
          ))}

          <h2>Locations ({results.locations.total_items})</h2>
          {results.locations.items.map((item) => (
            <div key={item.id} className="card">
              <p><strong>Name:</strong> {item.name}</p>
              <p><strong>Risk:</strong> {item.risk}</p>
              <p><strong>Crime Rate:</strong> {item.crime_rate}</p>
            </div>
          ))}

          <h2>Resources ({results.resources.total_items})</h2>
          {results.resources.items.map((item) => (
            <div key={item.id} className="card">
              <p><strong>Title:</strong> {item.title}</p>
              <p><strong>Source:</strong> {item.source}</p>
              <p><strong>Topic:</strong> {item.topic}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
