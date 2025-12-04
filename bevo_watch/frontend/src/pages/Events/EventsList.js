import { useEffect, useState, useRef } from "react";
import {
  Container,
  Spinner,
  Button,
  Card,
  Row,
  Col,
  Form,
  Badge,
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

function EventsList() {
  const location = useLocation(); // get location from react-router
  const searchParams = new URLSearchParams(location.search);
  const initialQuery = searchParams.get("q") || ""; // get "q" from URL if present

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    type: "",
    status: "",
    q: initialQuery,
  }); // initialize q
  const [sortBy, setSortBy] = useState("report_date");
  const [searchText, setSearchText] = useState(initialQuery); // initialize search input

  const [filterOptions, setFilterOptions] = useState({ type: [], status: [] });

  const baseURL = "https://api.bevoguard.me/events";
  const debounceRef = useRef(null);
  const abortRef = useRef(null);
  const STATUS_LABELS = {
    active: "Active",
    resolved: "Resolved",
  };

  // Load filter dropdown options
  useEffect(() => {
    async function fetchFilterOptions() {
      try {
        const res = await fetch("https://api.bevoguard.me/filters/events");
        const json = await res.json();
        setFilterOptions(json);
      } catch (err) {
        console.error("Error loading event filters:", err);
      }
    }
    fetchFilterOptions();
  }, []);

  function normalizeEvent(e) {
    return {
      id: e.id,
      type: e.type || e.event_type || "Unknown",
      date: e.date || e.occ_dt || "N/A",
      report_date: e.report_date || e.rpt_dt || "N/A",
      date_from: e.date_from || e.occ_dt || "N/A",
      date_to: e.date_to || "N/A",
      severity: normalizeSeverity(e.severity),
      status: normalizeStatus(e.status),
    };
  }

  function normalizeSeverity(sev) {
    if (!sev) return 0;
    const s = sev.toString().toLowerCase();
    if (s.includes("high")) return 3;
    if (s.includes("medium")) return 2;
    if (s.includes("low")) return 1;
    return Number(sev) || 0;
  }

  function normalizeStatus(st) {
    if (!st) return "UNK";
    const s = st.toLowerCase();
    if (s.includes("active")) return "ACTI";
    if (s.includes("resolved")) return "INA";
    if (s.includes("reported")) return "INC";
    if (s.includes("addressed")) return "CBA";
    if (s.includes("mental")) return "EXMH";
    return "UNK";
  }

  const STATUS_COLORS = {
    ACTI: { label: "Active", color: "danger" },
    INA: { label: "Resolved", color: "success" },
    INC: { label: "Incident Reported", color: "warning" },
    CBA: { label: "Case Being Addressed", color: "warning" },
    EXMH: { label: "Emergency Mental Health", color: "warning" },
    UNK: { label: "Unknown", color: "secondary" },
  };

  const SEVERITY_COLORS = {
    1: { label: "Low", color: "success" },
    2: { label: "Medium", color: "warning" },
    3: { label: "High", color: "danger" },
    0: { label: "Unknown", color: "secondary" },
  };

  const getStatusInfo = (s) => STATUS_COLORS[s] || STATUS_COLORS.UNK;
  const getSeverityInfo = (s) => SEVERITY_COLORS[s] || SEVERITY_COLORS[0];

  // Debounce filter and search changes
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      setFilters((prev) => ({ ...prev, q: searchText }));
      setPage(1);
    }, 500);

    return () => clearTimeout(debounceRef.current);
  }, [searchText]);

  // Fetch events
  useEffect(() => {
    async function fetchEvents() {
      setLoading(true);
      if (abortRef.current) abortRef.current.abort();
      abortRef.current = new AbortController();

      try {
        const params = new URLSearchParams({ page, per_page: 9, sort: sortBy });

        if (filters.type) params.append("type", filters.type);
        if (filters.status) params.append("status", filters.status);
        if (filters.q) params.append("q", filters.q);

        const res = await fetch(`${baseURL}?${params}`, {
          signal: abortRef.current.signal,
        });

        if (!res.ok) throw new Error(`Fetch failed ${res.status}`);
        const json = await res.json();
        const list = json.items || json.data || [];
        setEvents(list.map(normalizeEvent));
        setPagination(json.pagination || {});
      } catch (err) {
        if (err.name !== "AbortError") console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
    return () => abortRef.current?.abort();
  }, [page, filters, sortBy]);

  const handleTypeChange = (e) => {
    setFilters({ ...filters, type: e.target.value });
    setPage(1);
  };
  const handleStatusChange = (e) => {
    setFilters({ ...filters, status: e.target.value });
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
      <h2>Events</h2>
      <p>
        <strong>Total Events:</strong> {pagination.total_items || 0}
      </p>

      {/* Filter bar */}
      <div className="d-flex mb-3 gap-2 flex-wrap align-items-center">
        <Form.Control
          placeholder="Search events..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ minWidth: 220 }}
        />

        <Form.Select
          value={filters.type}
          onChange={handleTypeChange}
          style={{ minWidth: 220 }}
        >
          <option value="">All Types</option>
          {filterOptions.type.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Form.Select>

        <Form.Select
          value={filters.status}
          onChange={handleStatusChange}
          style={{ minWidth: 180 }}
        >
          <option value="">All Statuses</option>
          {filterOptions.status.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s] || s}
            </option>
          ))}
        </Form.Select>

        <Form.Select
          onChange={handleSortChange}
          value={sortBy}
          style={{ minWidth: 220 }}
        >
          <option value="report_date">Report Date ↓</option>
          <option value="-report_date">Report Date ↑</option>
          <option value="date">Occurrence Date ↓</option>
          <option value="-date">Occurrence Date ↑</option>
          <option value="severity">Severity ↓</option>
          <option value="-severity">Severity ↑</option>
        </Form.Select>
      </div>

      <Row xs={1} sm={2} md={2} lg={3} className="g-4">
        {events.map((e) => (
          <Col key={e.id}>
            <Card>
              <Card.Body>
                <Card.Title
                  dangerouslySetInnerHTML={{
                    __html: highlightMatch(e.type, searchText),
                  }}
                />

                <Card.Text>
                  <strong>Occurrence Date:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(e.date, searchText),
                    }}
                  />
                  <br />
                  <strong>Reported Date:</strong>{" "}
                  <span
                    dangerouslySetInnerHTML={{
                      __html: highlightMatch(e.report_date, searchText),
                    }}
                  />
                  <br />
                  <strong>Severity:</strong>{" "}
                  <Badge bg={getSeverityInfo(e.severity).color}>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: highlightMatch(
                          getSeverityInfo(e.severity).label,
                          searchText
                        ),
                      }}
                    />
                  </Badge>
                  <br />
                  <strong>Status:</strong>{" "}
                  <Badge bg={getStatusInfo(e.status).color}>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: highlightMatch(
                          getStatusInfo(e.status).label,
                          searchText
                        ),
                      }}
                    />
                  </Badge>
                </Card.Text>

                <Link to={`/events/${e.id}`} className="btn btn-primary">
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

export default EventsList;
