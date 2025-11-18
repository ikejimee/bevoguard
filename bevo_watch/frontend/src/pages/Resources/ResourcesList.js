import { useEffect, useState } from "react";
import { Container, Spinner, Button, Card, Row, Col, Form } from "react-bootstrap";
import { Link } from "react-router";

function ResourcesList() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ topic: "", type: "" });
  const [sortBy, setSortBy] = useState("last_updated");
  const [order, setOrder] = useState("desc");

  const baseURL = "https://api.bevoguard.me/resources";

  useEffect(() => {
    async function fetchResources() {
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
        setResources(result.data || result.items || result || []);
        setPagination(result.pagination || result.meta || {});
      } catch (err) {
        console.error("Error fetching resources:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchResources();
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
      <h2>Resources</h2>
      <p><strong>Total Resources:</strong> {pagination.total_items || 0}</p>

      <Form className="d-flex mb-3 gap-2">
        <Form.Control
          placeholder="Filter by Topic"
          name="topic"
          value={filters.topic}
          onChange={handleFilterChange}
        />
        <Form.Control
          placeholder="Filter by Type"
          name="type"
          value={filters.type}
          onChange={handleFilterChange}
        />
        <Form.Select onChange={handleSortChange} defaultValue="last_updated-desc">
          <option value="last_updated-desc">Published Date ↓</option>
          <option value="last_updated-asc">Published Date ↑</option>
          <option value="title-asc">Title ↑</option>
          <option value="title-desc">Title ↓</option>
        </Form.Select>
      </Form>

      <Row xs={1} sm={2} md={2} lg={3} className="g-4">
        {resources.map((r) => (
          <Col key={r.id}>
            <Card>
              <Card.Body>
                <Card.Title>{r.title}</Card.Title>
                <Card.Text>
                  <strong>Source:</strong> {r.source || "N/A"}<br/>
                  <strong>Type:</strong> {r.type || "N/A"}<br/>
                  <strong>Published:</strong> {r.published ? new Date(r.published).toLocaleDateString() : "N/A"}<br/>
                  <strong>Last Updated:</strong> {r.last_updated ? new Date(r.last_updated).toLocaleDateString() : "N/A"}
                </Card.Text>
                <Link to={`/resources/${r.id}`} className="btn btn-primary">View Details</Link>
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

export default ResourcesList;
