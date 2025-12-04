import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/SearchPage.css";

const baseURL = "https://api.bevoguard.me/search";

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
      const response = await fetch(
        `${baseURL}?q=${encodeURIComponent(query)}&page=1&per_page=10`
      );
      if (!response.ok)
        throw new Error(`API returned status ${response.status}`);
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

  const highlightMatch = (value) => {
    if (!value) return "";
    const text = String(value);
  
    if (!searchInput) return text;
  
    const escaped = searchInput.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "gi");
  
    return text.replace(regex, (match) => `<span class="highlight">${match}</span>`);
  };
  

  const renderSection = (title, data, type) => (
    <div className="section">
      <h2>
        {title} ({data.total_items})
      </h2>

      {data.total_items > 10 && (
        <Link
          to={`/${type}?q=${encodeURIComponent(searchInput)}`}
          className="btn btn-link"
        >
          View all results
        </Link>
      )}

      {data.items.length === 0 && <p>No {title.toLowerCase()} found.</p>}

      <div className="card-grid">
        {data.items.map((item) => (
          <div key={item.id} className="card">
            {type === "events" && (
              <>
                <p>
                  <strong>Type:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(item.type),
                    }}
                  />
                </p>
                <p>
                  <strong>Date:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(item.date),
                    }}
                  />
                </p>
                <p>
                  <strong>Severity:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(item.severity),
                    }}
                  />
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(item.status),
                    }}
                  />
                </p>
              </>
            )}
            {type === "locations" && (
              <>
                <p>
                  <strong>Name:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(item.name),
                    }}
                  />
                </p>
                <p>
                  <strong>Risk:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(item.risk),
                    }}
                  />
                </p>
                <p>
                  <strong>Crime Rate:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(item.crime_rate),
                    }}
                  />
                </p>
              </>
            )}
            {type === "resources" && (
              <>
                <p>
                  <strong>Title:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(item.title),
                    }}
                  />
                </p>
                <p>
                  <strong>Source:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(item.source),
                    }}
                  />
                </p>
                <p>
                  <strong>Topic:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(item.topic),
                    }}
                  />
                </p>
              </>
            )}
            <Link to={`/${type}/${item.id}`} className="btn btn-primary">
              View Details
            </Link>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="search-page">
      <h1>Search</h1>
      <form onSubmit={handleSearch} className="search-form">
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
          {renderSection("Events", results.events, "events")}
          {renderSection("Locations", results.locations, "locations")}
          {renderSection("Resources", results.resources, "resources")}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
