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
    (match) => `<span class="highlight">${match}</span>`
  );
};

function ResourcesList() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialQuery = searchParams.get("q") || ""; // get query from URL

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const [filterOptions, setFilterOptions] = useState({ source: [], topic: [] });
  const [filters, setFilters] = useState({
    source: "",
    topic: "",
    q: initialQuery,
  }); // prefill q
  const [searchText, setSearchText] = useState(initialQuery); // prefill search input
  const [sortBy, setSortBy] = useState("title");

  const baseURL = "https://api.bevoguard.me/resources";
  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    async function fetchFilterOptions() {
      try {
        const res = await fetch("https://api.bevoguard.me/filters/resources");
        const json = await res.json();
        setFilterOptions(json);
      } catch (err) {
        console.error("Failed fetching filter options", err);
      }
    }
    fetchFilterOptions();
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setFilters((prev) => ({ ...prev, q: searchText }));
      setPage(1);
    }, 400);
    return () => debounceRef.current && clearTimeout(debounceRef.current);
  }, [searchText]);

  useEffect(() => {
    async function fetchResources() {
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
        if (!res.ok) throw new Error(`Fetch failed ${res.status}`);
        const data = await res.json();
        setResources(data.items || []);
        setPagination(data.pagination || {});
      } catch (err) {
        if (err.name !== "AbortError")
          console.error("Error fetching resources:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchResources();
    return () => abortRef.current?.abort();
  }, [page, filters, sortBy]);

  const handleSelectFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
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
      <h2>Resources</h2>
      <p>
        <strong>Total Resources:</strong> {pagination.total_items || 0}
      </p>

      <div className="d-flex mb-3 gap-2 flex-wrap align-items-center">
        <Form.Control
          placeholder="Search resources..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ minWidth: 200 }}
        />
        <Form.Select
          value={filters.source}
          onChange={(e) => handleSelectFilter("source", e.target.value)}
          style={{ minWidth: 180 }}
        >
          <option value="">All Sources</option>
          {filterOptions.source.map((src) => (
            <option key={src} value={src}>
              {src}
            </option>
          ))}
        </Form.Select>
        <Form.Select
          value={filters.topic}
          onChange={(e) => handleSelectFilter("topic", e.target.value)}
          style={{ minWidth: 180 }}
        >
          <option value="">All Topics</option>
          {filterOptions.topic.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Form.Select>
        <Form.Select
          onChange={handleSortChange}
          value={sortBy}
          style={{ minWidth: 220 }}
        >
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
                <Card.Title
                  dangerouslySetInnerHTML={{
                    __html: highlightMatch(r.title, searchText),
                  }}
                />

                <Card.Text>
                  <strong>Source:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(r.source || "N/A", searchText),
                    }}
                  />
                  <br />
                  <strong>Topic:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(r.topic || "N/A", searchText),
                    }}
                  />
                  <br />
                  <strong>Published:</strong>{" "}
                  {r.published
                    ? new Date(r.published).toLocaleDateString()
                    : "N/A"}
                  <br />
                  <strong>Description:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(
                        r.description
                          ? r.description.length > 60
                            ? r.description.slice(0, 60) + "..."
                            : r.description
                          : "N/A",
                        searchText
                      ),
                    }}
                  />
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

export default ResourcesList;
