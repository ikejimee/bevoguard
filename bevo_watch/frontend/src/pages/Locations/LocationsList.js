import { useEffect, useState } from "react";
import { Container, Spinner, Button, Card, Row, Col, Form } from "react-bootstrap";
import { Link } from "react-router";

function LocationsList() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ city: "", type: "" });
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");

  const baseURL = "https://api.bevoguard.me/locations";

  useEffect(() => {
    async function fetchLocations() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page,
          per_page: 8,
          sort_by: sortBy,
          order,
          ...filters
        });
        const response = await fetch(`${baseURL}?${params}`);
        const result = await response.json();
        setLocations(result.data || result.items || result || []);
        setPagination(result.pagination || result.meta || {});
      } catch (err) {
        console.error("Error fetching locations:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchLocations();
  }, [page, filters, sortBy, order]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1); // reset to first page
  };

  const handleSortChange = (e) => {
    const [field, direction] = e.target.value.split("-");
    setSortBy(field);
    setOrder(direction);
    setPage(1);
  };

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <Container className="mt-4">
      <h2>Locations</h2>
      <p><strong>Total Locations:</strong> {pagination.total_items || 0}</p>

      {/* Filters & Sorting */}
      <Form className="d-flex mb-3 gap-2">
        <Form.Control
          placeholder="Filter by City"
          name="city"
          value={filters.city}
          onChange={handleFilterChange}
        />
        <Form.Control
          placeholder="Filter by Type"
          name="type"
          value={filters.type}
          onChange={handleFilterChange}
        />
        <Form.Select onChange={handleSortChange} defaultValue="name-asc">
          <option value="name-asc">Name ↑</option>
          <option value="name-desc">Name ↓</option>
          <option value="safety_score-asc">Safety Score ↑</option>
          <option value="safety_score-desc">Safety Score ↓</option>
        </Form.Select>
      </Form>

      <Row xs={1} sm={2} md={3} lg={4} className="g-4">
        {locations.map((loc) => (
          <Col key={loc.id}>
            <Card>
              <Card.Body>
                <Card.Title>{loc.name}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">{loc.city}</Card.Subtitle>
                <Card.Text>
                  <strong>Type:</strong> {loc.type}<br/>
                  <strong>Risk:</strong> {loc.risk}<br/>
                  <strong>Safety Score:</strong> {loc.safety_score}
                </Card.Text>
                <Link to={`/locations/${loc.id}`} className="btn btn-primary">View Details</Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <div className="d-flex justify-content-between align-items-center mt-4">
        <Button disabled={!pagination.has_prev} onClick={() => setPage(page - 1)}>Previous</Button>
        <span>Page {pagination.page || 1} of {pagination.total_pages || 1}</span>
        <Button disabled={!pagination.has_next} onClick={() => setPage(page + 1)}>Next</Button>
      </div>
    </Container>
  );
}

export default LocationsList;
