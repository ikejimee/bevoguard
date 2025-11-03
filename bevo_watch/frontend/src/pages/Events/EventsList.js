import { useEffect, useState } from "react";
import { Container, Spinner, Button, Card, Row, Col, Form } from "react-bootstrap";
import { Link } from "react-router";

function EventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ type: "", status: "" });
  const [sortBy, setSortBy] = useState("date");
  const [order, setOrder] = useState("desc");

  const baseURL = "https://api.bevoguard.me/events";

  useEffect(() => {
    async function fetchEvents() {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page,
          per_page: 6,
          sort_by: sortBy,
          order,
          ...filters
        });
        const response = await fetch(`${baseURL}?${params}`);
        const result = await response.json();
        setEvents(result.data || []);
        setPagination(result.pagination || {});
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, [page, filters, sortBy, order]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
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
      <h2>Events</h2>
      <p><strong>Total Events:</strong> {pagination.total_items || 0}</p>

      <Form className="d-flex mb-3 gap-2">
        <Form.Control
          placeholder="Filter by Type"
          name="type"
          value={filters.type}
          onChange={handleFilterChange}
        />
        <Form.Control
          placeholder="Filter by Status"
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
        />
        <Form.Select onChange={handleSortChange} defaultValue="date-desc">
          <option value="date-desc">Date ↓</option>
          <option value="date-asc">Date ↑</option>
          <option value="severity-desc">Severity ↓</option>
          <option value="severity-asc">Severity ↑</option>
        </Form.Select>
      </Form>

      <Row xs={1} sm={2} md={2} lg={3} className="g-4">
        {events.map((e) => (
          <Col key={e.id}>
            <Card>
              <Card.Body>
                <Card.Title>{e.type}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">
                  {e.date_to}
                </Card.Subtitle>
                <Card.Text>
                  <strong>Severity:</strong> {e.severity || "N/A"}<br/>
                  <strong>Status:</strong> {e.status || "N/A"}<br/>
                  <strong>Description:</strong> {e.description || "None"}
                </Card.Text>
                <Link to={`/events/${e.id}`} className="btn btn-primary">View Details</Link>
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

export default EventsList;
