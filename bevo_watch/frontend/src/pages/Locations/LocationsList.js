import { useEffect, useState, useRef } from "react";
import { Container, Spinner, Button, Card, Row, Col, Form } from "react-bootstrap";
import { Link } from "react-router-dom";

function LocationsList() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  // pulled from the API
  const [filterOptions, setFilterOptions] = useState({
    on_campus: [],
    risk: []
  });

  const [filters, setFilters] = useState({
    risk: "",
    on_campus: "",
    q: ""
  });

  const [searchText, setSearchText] = useState("");

  const [sortBy, setSortBy] = useState("name");

  const baseURL = "https://api.bevoguard.me/locations";

  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  //
  // Fetch dropdown filter options
  //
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

  //
  // Debounce global search
  //
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      setFilters(prev => ({ ...prev, q: searchText }));
      setPage(1);
    }, 500);

    return () => debounceRef.current && clearTimeout(debounceRef.current);
  }, [searchText]);

  //
  // Fetch locations
  //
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
          ...filters
        });

        const res = await fetch(`${baseURL}?${params}`, {
          signal: abortRef.current.signal
        });
        if (!res.ok) throw new Error("Fetch failed");

        const json = await res.json();
        const list = json.data || json.items || [];

        const enhanced = await Promise.all(
          list.map(async loc => {
            try {
              const eventsRes = await fetch(
                `https://api.bevoguard.me/locations/${loc.id}/events`
              );
              const eventsJson = await eventsRes.json();
              return {
                ...loc,
                _events_count: (eventsJson.data || eventsJson.events || []).length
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

  //
  // Handlers
  //
  const handleOnCampusChange = e => {
    setFilters({ ...filters, on_campus: e.target.value });
    setPage(1);
  };

  const handleRiskChange = e => {
    setFilters({ ...filters, risk: e.target.value });
    setPage(1);
  };

  const handleSortChange = e => {
    setSortBy(e.target.value);
    setPage(1);
  };

  //
  // Loading State
  //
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
      <h2>Locations</h2>

      <p>
        <strong>Total Locations:</strong> {pagination.total_items || 0}
      </p>

      {/* Filter bar */}
      <div className="d-flex mb-3 gap-2 flex-wrap align-items-center">

        {/* On Campus Dropdown */}
        <Form.Select
          name="on_campus"
          value={filters.on_campus}
          onChange={handleOnCampusChange}
          style={{ minWidth: 130 }}
        >
          <option value="">All</option>

          {filterOptions.on_campus.map(val => (
            <option key={val} value={val}>
              {val === "true" ? "On Campus" : "Off Campus"}
            </option>
          ))}
        </Form.Select>

        {/* Risk Dropdown */}
        <Form.Select
          name="risk"
          value={filters.risk}
          onChange={handleRiskChange}
          style={{ minWidth: 200 }}
        >
          <option value="">All Risks</option>

          {filterOptions.risk.map(r => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </Form.Select>

        {/* Global Search */}
        <Form.Control
          placeholder="Search locations..."
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{ minWidth: 220 }}
        />

        {/* Sort */}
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

      {/* Cards */}
      <Row xs={1} sm={2} md={3} lg={4} className="g-4">
        {locations.map(loc => (
          <Col key={loc.id}>
            <Card>
              <Card.Body>
                <Card.Title>{loc.name}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">{loc.city}</Card.Subtitle>

                <Card.Text>
                  <strong>Total Incidents:</strong> {loc._events_count}
                  <br />
                  <strong>Crime Rate:</strong> {loc.crime_rate}
                  <br />
                  <strong>Risk:</strong> {loc.risk}
                  <br />
                  <strong>Safety Score:</strong> {loc.safety_score}
                  <br />
                  <strong>On Campus:</strong> {loc.on_campus ? "Yes" : "No"}
                </Card.Text>

                <Link to={`/locations/${loc.id}`} className="btn btn-primary">
                  View Details
                </Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Pagination */}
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
