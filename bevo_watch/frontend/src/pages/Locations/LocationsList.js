import { useEffect, useState, useRef } from "react";
import { Container, Spinner, Button, Card, Row, Col, Form } from "react-bootstrap";
import { Link } from "react-router-dom"; // ensure this is the DOM package

function LocationsList() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ risk: "", on_campus: "" });
  const [riskInput, setRiskInput] = useState("");
  const [sortBy, setSortBy] = useState("name");

  const baseURL = "https://api.bevoguard.me/locations";

  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      setFilters((prev) => ({ ...prev, risk: riskInput }));
      setPage(1);
    }, 500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [riskInput]);

  useEffect(() => {
    async function fetchLocations() {
      setLoading(true);

      if (abortRef.current) {
        abortRef.current.abort();
      }
      abortRef.current = new AbortController();

      try {
        const params = new URLSearchParams({
          page,
          per_page: 8,
          sort: sortBy,
          ...filters
        });

        const res = await fetch(`${baseURL}?${params}`, { signal: abortRef.current.signal });
        if (!res.ok) throw new Error(`Fetch failed ${res.status}`);
        const json = await res.json();
        const list = json.data || json.items || [];

        const enhanced = await Promise.all(
          list.map(async (loc) => {
            try {
              const eventsRes = await fetch(
                `https://api.bevoguard.me/locations/${loc.id}/events`
              );
              const eventsJson = await eventsRes.json();
              const events = eventsJson.data || eventsJson.events || [];
              return { ...loc, _events_count: events.length };
            } catch (err) {
              return { ...loc, _events_count: 0 };
            }
          })
        );

        setLocations(enhanced);
        setPagination(json.pagination || json.meta || {});
      } catch (err) {
        if (err.name === "AbortError") {
        } else {
          console.error("Error fetching locations:", err);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchLocations();

    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [page, filters, sortBy]);

  const handleOnCampusChange = (e) => {
    setFilters({ ...filters, on_campus: e.target.value });
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );
  }

  return (
    <Container className="mt-4" style={{ paddingBottom: "50px" }}>
      <h2>Locations</h2>

      <p>
        <strong>Total Locations:</strong> {pagination.total_items || 0}
      </p>

      <div className="d-flex mb-3 gap-2 align-items-center">
        <Form.Select
          name="on_campus"
          value={filters.on_campus}
          onChange={handleOnCampusChange}
          style={{ minWidth: 130 }}
        >
          <option value="">All</option>
          <option value="true">On Campus</option>
          <option value="false">Off Campus</option>
        </Form.Select>

        <Form.Control
          name="risk"
          placeholder="Filter risk (e.g. theft)"
          value={riskInput}
          onChange={(e) => setRiskInput(e.target.value)}
          style={{ minWidth: 220 }}
        />

        <Form.Select onChange={handleSortChange} value={sortBy} style={{ minWidth: 180 }}>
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
                <Card.Title>{loc.name}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">
                  {loc.city}
                </Card.Subtitle>
                <Card.Text>
                  <strong>Total Incidents:</strong>{" "}{loc._events_count ?? 0}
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

      <div className="d-flex justify-content-between align-items-center mt-4">
        <Button disabled={!pagination.has_prev} onClick={() => setPage(page - 1)} type="button">
          Previous
        </Button>

        <span>
          Page {pagination.page || 1} of {pagination.total_pages || 1}
        </span>

        <Button disabled={!pagination.has_next} onClick={() => setPage(page + 1)} type="button">
          Next
        </Button>
      </div>
    </Container>
  );
}

export default LocationsList;
