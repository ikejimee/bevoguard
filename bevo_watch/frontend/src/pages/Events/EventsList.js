import { useEffect, useState, useRef } from "react";
import { Container, Spinner, Button, Card, Row, Col, Form, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";

function EventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ type: "", status: "" });
  const [typeInput, setTypeInput] = useState("");
  const [statusInput, setStatusInput] = useState("");
  const [sortBy, setSortBy] = useState("report_date");
  const [rawEvents, setRawEvents] = useState([]); // store unfiltered events

  const baseURL = "https://api.bevoguard.me/events";
  const debounceRef = useRef(null);
  const abortRef = useRef(null);
  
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
    UNK: { label: "Unknown", color: "secondary" }
  };

  const SEVERITY_COLORS = {
    1: { label: "Low", color: "success" },
    2: { label: "Medium", color: "warning" },
    3: { label: "High", color: "danger" },
    0: { label: "Unknown", color: "secondary" }
  };

  const getStatusInfo = (s) => STATUS_COLORS[s] || STATUS_COLORS.UNK;
  const getSeverityInfo = (s) => SEVERITY_COLORS[s] || SEVERITY_COLORS[0];

  // Debounce input for filters
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      setFilters({ type: typeInput, status: statusInput });
      setPage(1);
    }, 500);

    return () => clearTimeout(debounceRef.current);
  }, [typeInput, statusInput]);

  useEffect(() => {
    async function fetchEvents() {
      setLoading(true);
      if (abortRef.current) abortRef.current.abort();
      abortRef.current = new AbortController();

      try {
        const params = new URLSearchParams({ page, per_page: 8, sort: sortBy });

        // Append filters only if they have a value
        if (filters.type) params.append("type", filters.type);
        if (filters.status) params.append("status", filters.status);

        const res = await fetch(`${baseURL}?${params}`, { signal: abortRef.current.signal });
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

  const filteredEvents = rawEvents.filter((e) => {
    const typeMatch = e.type.toLowerCase().includes(filters.type.toLowerCase());
    const statusMatch = e.status.toLowerCase().includes(filters.status.toLowerCase());
    return typeMatch && statusMatch;
  });

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <Container className="mt-4" style={{ paddingBottom: "50px" }}>
      <h2>Events</h2>
      <p><strong>Total Events:</strong> {pagination.total_items || 0}</p>

      <div className="d-flex mb-3 gap-2 align-items-center">
        <Form.Control
          placeholder="Filter by Type"
          value={typeInput}
          onChange={(e) => setTypeInput(e.target.value)}
          style={{ minWidth: 180 }}
        />
        <Form.Control
          placeholder="Filter by Status"
          value={statusInput}
          onChange={(e) => setStatusInput(e.target.value)}
          style={{ minWidth: 180 }}
        />
        <Form.Select onChange={handleSortChange} value={sortBy} style={{ minWidth: 220 }}>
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
                <Card.Title>{e.type}</Card.Title>

                <Card.Text>
                  <strong>Occurrence Date:</strong> {e.date}<br />
                  <strong>Reported Date:</strong> {e.report_date}<br />

                  <strong>Severity:</strong>{" "}
                  <Badge bg={getSeverityInfo(e.severity).color}>
                    {getSeverityInfo(e.severity).label}
                  </Badge>
                  <br/>

                  <strong>Status:</strong>{" "}
                  <Badge bg={getStatusInfo(e.status).color}>
                    {getStatusInfo(e.status).label}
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
        <Button disabled={!pagination.has_prev} onClick={() => setPage(page - 1)} type="button">Previous</Button>
        <span>Page {pagination.page || 1} of {pagination.total_pages || 1}</span>
        <Button disabled={!pagination.has_next} onClick={() => setPage(page + 1)} type="button">Next</Button>
      </div>
    </Container>
  );
}

export default EventsList;
