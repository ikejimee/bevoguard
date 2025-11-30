import { useEffect, useState, useRef } from "react";
import { Container, Spinner, Button, Card, Row, Col, Form } from "react-bootstrap";
import { Link } from "react-router-dom";

function ResourcesList() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ source: "", topic: "" });
  const [sourceInput, setSourceInput] = useState("");
  const [topicInput, setTopicInput] = useState("");
  const [sortBy, setSortBy] = useState("title");

  const baseURL = "https://api.bevoguard.me/resources";

  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  // Debounce input filters
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      setFilters({ source: sourceInput, topic: topicInput });
      setPage(1);
    }, 500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [sourceInput, topicInput]);

  // Fetch resources
  useEffect(() => {
    async function fetchResources() {
      setLoading(true);

      if (abortRef.current) abortRef.current.abort();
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
        const data = await res.json();

        setResources(data.items || []);
        setPagination(data.pagination || {});
      } catch (err) {
        if (err.name !== "AbortError") console.error("Error fetching resources:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchResources();

    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [page, filters, sortBy]);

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
      <h2>Resources</h2>
      <p>
        <strong>Total Resources:</strong> {pagination.total_items || 0}
      </p>

      <div className="d-flex mb-3 gap-2 align-items-center">
        <Form.Control
          placeholder="Filter by Source"
          value={sourceInput}
          onChange={(e) => setSourceInput(e.target.value)}
          style={{ minWidth: 180 }}
        />
        <Form.Control
          placeholder="Filter by Topic"
          value={topicInput}
          onChange={(e) => setTopicInput(e.target.value)}
          style={{ minWidth: 180 }}
        />

        <Form.Select onChange={handleSortChange} value={sortBy} style={{ minWidth: 220 }}>
          <option value="title">Title ↑</option>
          <option value="-title">Title ↓</option>
          <option value="published">Published Date ↑</option>
          <option value="-published">Published Date ↓</option>
          <option value="description">Description ↑</option>
          <option value="-description">Description ↓</option>
        </Form.Select>
      </div>

      <Row xs={1} sm={2} md={3} lg={4} className="g-4">
        {resources.map((r) => (
          <Col key={r.id}>
            <Card>
              <Card.Body>
                <Card.Title>{r.title}</Card.Title>
                <Card.Text>
                  <strong>Source:</strong> {r.source || "N/A"}
                  <br />
                  <strong>Topic:</strong> {r.topic || "N/A"}
                  <br />
                  <strong>Published Date:</strong>{" "}
                  {r.published ? new Date(r.published).toLocaleDateString() : "N/A"}
                  <br />
                  <strong>Description:</strong> {r.description ? (r.description.length > 60 ? r.description.slice(0, 60) + "..." : r.description) : "N/A"}
                </Card.Text>
                <Link to={`/resources/${r.id}`} className="btn btn-primary">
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

export default ResourcesList;
