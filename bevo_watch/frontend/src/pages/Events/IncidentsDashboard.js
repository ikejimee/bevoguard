import { useEffect, useState } from "react";
import { Card, Container, Row, Col, Form, Spinner, Badge } from "react-bootstrap";

const API = "https://api.bevoguard.me/events";

const STATUS_MAP = {
  active: { label: "Active", color: "success" },
  resolved: { label: "Resolved", color: "secondary" },
  incident: { label: "Incident", color: "danger" },
  unknown: { label: "Unknown", color: "dark" }
};

const SEVERITY_MAP = {
  low: { label: "Low", color: "success" },
  medium: { label: "Medium", color: "warning" },
  high: { label: "High", color: "danger" },
  severe: { label: "Severe", color: "danger" }
};

export default function IncidentsDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [typeFilter, setTypeFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [neighborhoodFilter, setNeighborhoodFilter] = useState("");

  // -------------------------------------------------
  // FETCH ALL EVENTS AT ONCE (FAST)
  // -------------------------------------------------
  useEffect(() => {
    async function load() {
      setLoading(true);

      try {
        const res = await fetch(`${API}?per_page=1000`);
        const json = await res.json();
        const items = json.items || json.data || [];

        // Only recent 30 days
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 30);

        const recent = items.filter(ev => new Date(ev.date) >= cutoff);

        // Attach real address
        const enriched = recent.map(ev => ({
          ...ev,
          address: ev.location_raw || "Unknown"
        }));

        // Filter valid addresses
        const valid = enriched.filter(ev => {
          const a = ev.address.trim().toLowerCase();
          if (a === "unknown") return false;
          if (a.includes("confidential")) return false;
          if (a.includes("undisclosed")) return false;
          return a.length > 3;
        });

        setEvents(valid);
      } catch (err) {
        console.error("Error loading events:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  // -------------------------------------------------
  // FILTERED EVENTS FOR UI
  // -------------------------------------------------
  const displayed = events.filter(ev => {
    if (typeFilter && ev.type !== typeFilter) return false;
    if (severityFilter && ev.severity !== severityFilter) return false;

    const address = ev.address.toLowerCase();
    if (
      neighborhoodFilter &&
      !address.includes(neighborhoodFilter.toLowerCase())
    )
      return false;

    return true;
  });

  // -------------------------------------------------
  // SEVERITY COUNTS (NO UNKNOWN)
  // -------------------------------------------------
  const severityCounts = {
    low: displayed.filter(e => e.severity === "low").length,
    medium: displayed.filter(e => e.severity === "medium").length,
    high: displayed.filter(e => e.severity === "high").length,
    severe: displayed.filter(e => e.severity === "severe").length
  };

  // -------------------------------------------------
  // TOP CRIME TYPES
  // -------------------------------------------------
  const typeCount = {};
  displayed.forEach(ev => {
    typeCount[ev.type] = (typeCount[ev.type] || 0) + 1;
  });

  const topTypes = Object.entries(typeCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 1);

  // -------------------------------------------------
  // STATUS COUNTS
  // -------------------------------------------------
  const active = displayed.filter(e => e.status === "active").length;
  const resolved = displayed.filter(e => e.status === "resolved").length;

  // -------------------------------------------------
  // PEAK CRIME TIME + SAFEST TIME
  // -------------------------------------------------
  const hourCount = {};

  displayed.forEach(ev => {
    if (!ev.time) return;
    const hour = parseInt(ev.time.split(":")[0]);
    if (isNaN(hour)) return;

    hourCount[hour] = (hourCount[hour] || 0) + 1;
  });

  const peakHour =
    Object.keys(hourCount).sort((a, b) => hourCount[b] - hourCount[a])[0] || null;

  const safeHour =
    Object.keys(hourCount).sort((a, b) => hourCount[a] - hourCount[b])[0] || null;

  const formatHour = (h) => {
    if (h === null) return "N/A";
    const hr = h % 12 || 12;
    return `${hr} ${h >= 12 ? "PM" : "AM"}`;
  };

  // -------------------------------------------------
  // RENDER UI
  // -------------------------------------------------
  return (
    <Container className="mt-4">
      <h2 className="mb-3">Incidents Dashboard</h2>
      <p className="text-muted">
        Fast loading — only incidents with real locations (last 30 days)
      </p>

      {loading ? (
        <div className="text-center py-5" style={{ paddingTop: "120px" }}>
          <Spinner animation="border" variant="primary" />
          <div style={{ marginTop: "15px", fontSize: "1.2rem", color: "#555" }}>
            Fetching incident data…
          </div>
        </div>
      ) : (
        <>
          {/* SUMMARY ROW */}
          <Row className="mb-4">
            <CardSummary title="Total (Last 30 Days)" value={displayed.length} />

            <CardSummary
              title="Most Common Type"
              value={topTypes[0]?.[0] || "N/A"}
            />

            <Col md={3}>
              <Card className="p-3 text-center shadow-sm">
                <h5>Severity Breakdown</h5>
                <div>Low: {severityCounts.low}</div>
                <div>Medium: {severityCounts.medium}</div>
                <div>High: {severityCounts.high}</div>
                <div>Severe: {severityCounts.severe}</div>
              </Card>
            </Col>

            <CardStatus active={active} resolved={resolved} />
          </Row>

          {/* PEAK TIME CARD */}
          <Row className="mb-4">
            <Col md={4}>
              <Card className="p-3 text-center shadow-sm">
                <h4>Peak Crime Time</h4>
                <div className="text-danger fw-bold">
                  {formatHour(peakHour)}
                </div>

                <h5 className="mt-3">Safest Time</h5>
                <div className="text-success fw-bold">
                  {formatHour(safeHour)}
                </div>
              </Card>
            </Col>
          </Row>

          {/* FILTERS */}
          <Row className="mb-3">
            <Col md={4}>
              <Form.Control
                placeholder="Search by street or neighborhood…"
                value={neighborhoodFilter}
                onChange={e => setNeighborhoodFilter(e.target.value)}
              />
            </Col>

            <Col md={4}>
              <Form.Select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                <option value="">All Types</option>
                {[...new Set(events.map(e => e.type))].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Form.Select>
            </Col>

            <Col md={4}>
              <Form.Select
                value={severityFilter}
                onChange={e => setSeverityFilter(e.target.value)}
              >
                <option value="">Severity</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="severe">Severe</option>
              </Form.Select>
            </Col>
          </Row>

          {/* EVENT CARDS */}
          <Row xs={1} sm={2} md={3} lg={3} className="g-4">
            {displayed.map(ev => {
              const statusInfo = STATUS_MAP[ev.status] || STATUS_MAP.unknown;
              const severityInfo = SEVERITY_MAP[ev.severity] || SEVERITY_MAP.unknown;

              return (
                <Col key={ev.id}>
                  <Card className="p-3 shadow-sm">
                    <h5>{ev.type}</h5>

                    <div><strong>Date:</strong> {ev.date}</div>
                    <div><strong>Address:</strong> {ev.address}</div>

                    <div>
                      <strong>Severity:</strong>{" "}
                      <Badge bg={severityInfo.color}>{severityInfo.label}</Badge>
                    </div>

                    <div>
                      <strong>Status:</strong>{" "}
                      <Badge bg={statusInfo.color}>{statusInfo.label}</Badge>
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </>
      )}
    </Container>
  );
}

/* -------------------------------------------------
   SMALL COMPONENTS
------------------------------------------------- */

function CardSummary({ title, value }) {
  return (
    <Col md={3}>
      <Card className="p-3 text-center shadow-sm">
        <h5>{title}</h5>
        <h3>{value}</h3>
      </Card>
    </Col>
  );
}

function CardStatus({ active, resolved }) {
  return (
    <Col md={3}>
      <Card className="p-3 text-center shadow-sm">
        <h5>Status</h5>
        <div>Resolved: {resolved}</div>
        <div>Active: {active}</div>
      </Card>
    </Col>
  );
}
