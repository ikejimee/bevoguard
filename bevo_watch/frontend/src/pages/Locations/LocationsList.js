import { useEffect, useState, useRef } from "react";
import {
  Container,
  Spinner,
  Button,
  Card,
  Row,
  Col,
  Form,
} from "react-bootstrap";
import { Link, useLocation } from "react-router-dom"; // added useLocation

const highlightMatch = (value, query) => {
  if (!value) return "";
  const text = String(value);
  if (!query) return text;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "gi");

  return text.replace(
    regex,
    (match) => `<span class="highlight-text">${match}</span>`
  );
};

function LocationsList() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialQuery = searchParams.get("q") || ""; // get query from URL

  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const [filterOptions, setFilterOptions] = useState({
    on_campus: [],
    risk: [],
  });
  const [filters, setFilters] = useState({
    risk: "",
    on_campus: "",
    q: initialQuery,
  }); // prefill q
  const [searchText, setSearchText] = useState(initialQuery); // prefill search input
  const [sortBy, setSortBy] = useState("name");

  const baseURL = "https://api.bevoguard.me/locations";
  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    async function fetchFilters() {
      try {
        const res = await fetch("https://api.bevoguard.me/filters/locations");
        const json = await res.json();
        setFilterOptions(json);
      } catch (err) {
        console.error("Error loading filters:", err);
      }
    }
    fetchFilters();
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setFilters((prev) => ({ ...prev, q: searchText }));
      setPage(1);
    }, 500);
    return () => debounceRef.current && clearTimeout(debounceRef.current);
  }, [searchText]);

  useEffect(() => {
    async function fetchLocations() {
      setLoading(true);
      if (abortRef.current) abortRef.current.abort();
      abortRef.current = new AbortController();

      try {
        const params = new URLSearchParams({
          page,
          per_page: 12,
          sort: sortBy,
          ...filters,
        });
        const res = await fetch(`${baseURL}?${params}`, {
          signal: abortRef.current.signal,
        });
        if (!res.ok) throw new Error("Fetch failed");
        const json = await res.json();
        const list = json.data || json.items || [];

        const enhanced = await Promise.all(
          list.map(async (loc) => {
            try {
              const eventsRes = await fetch(
                `https://api.bevoguard.me/locations/${loc.id}/events`
              );
              const eventsJson = await eventsRes.json();
              return {
                ...loc,
                _events_count: (eventsJson.data || eventsJson.events || [])
                  .length,
              };
            } catch {
              return { ...loc, _events_count: 0 };
            }
          })
        );

        setLocations(enhanced);
        setPagination(json.pagination || json.meta || {});
      } catch (err) {
        if (err.name !== "AbortError") console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchLocations();
    return () => abortRef.current?.abort();
  }, [page, filters, sortBy]);

  const handleOnCampusChange = (e) => {
    setFilters({ ...filters, on_campus: e.target.value });
    setPage(1);
  };
  const handleRiskChange = (e) => {
    setFilters({ ...filters, risk: e.target.value });
    setPage(1);
  };
  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  if (loading) {
    return (
      <div className="text-center py-5" style={{ paddingTop: "120px" }}>
        <Spinner animation="border" variant="primary" />
        <div style={{ marginTop: "15px", fontSize: "1.2rem", color: "#555" }}>
          Fetching live location data…
        </div>
      </div>
    );
  }

  return (
    <Container className="mt-4" style={{ paddingBottom: "50px" }}>
      <style>{`
        .highlight-text {
          background-color: yellow !important;
          display: inline;
        }
      `}</style>

      <h2>Locations</h2>
      <p>
        <strong>Total Locations:</strong> {pagination.total_items || 0}
      </p>

      <div className="d-flex mb-3 gap-2 flex-wrap align-items-center">
        <Form.Control
          placeholder="Search locations..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ minWidth: 220 }}
        />

        <Form.Select
          value={filters.on_campus}
          onChange={handleOnCampusChange}
          style={{ minWidth: 130 }}
        >
          <option value="">All</option>
          {filterOptions.on_campus.map((val) => (
            <option key={val} value={val}>
              {val === "true" ? "On Campus" : "Off Campus"}
            </option>
          ))}
        </Form.Select>

        <Form.Select
          value={filters.risk}
          onChange={handleRiskChange}
          style={{ minWidth: 200 }}
        >
          <option value="">All Risks</option>
          {filterOptions.risk.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </Form.Select>

        <Form.Select
          onChange={handleSortChange}
          value={sortBy}
          style={{ minWidth: 180 }}
        >
          <option value="name">Name ↑</option>
          <option value="-name">Name ↓</option>
          <option value="safety_score">Safety Score ↑</option>
          <option value="-safety_score">Safety Score ↓</option>
          <option value="crime_rate">Crime Rate ↑</option>
          <option value="-crime_rate">Crime Rate ↓</option>
        </Form.Select>
      </div>

      <Row xs={1} sm={2} md={3} lg={4} className="g-4">
        {locations.map((loc) => (
          <Col key={loc.id}>
            <Card>
              <Card.Body>
                <Card.Title>
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(loc.name, searchText),
                    }}
                  />
                </Card.Title>

                <Card.Subtitle className="mb-2 text-muted">
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(loc.city, searchText),
                    }}
                  />
                </Card.Subtitle>

                <Card.Text>
                  <strong>Total Incidents:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(loc._events_count, searchText),
                    }}
                  />
                  <br />
                  <strong>Crime Rate:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(loc.crime_rate, searchText),
                    }}
                  />
                  <br />
                  <strong>Risk:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(loc.risk, searchText),
                    }}
                  />
                  <br />
                  <strong>Safety Score:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(loc.safety_score, searchText),
                    }}
                  />
                  <br />
                  <strong>On Campus:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(
                        loc.on_campus ? "Yes" : "No",
                        searchText
                      ),
                    }}
                  />
                </Card.Text>

                <Link to={`/locations/${loc.id}`} className="btn btn-primary">
                  View Details
                </Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <div className="d-flex justify-content-between align-items-center mt-4">
        <Button
          disabled={!pagination.has_prev}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </Button>
        <span>
          Page {pagination.page || 1} of {pagination.total_pages || 1}
        </span>
        <Button
          disabled={!pagination.has_next}
          onClick={() => setPage(page + 1)}
        >
          Next
        </Button>
      </div>
    </Container>
  );
}

export default LocationsList;
