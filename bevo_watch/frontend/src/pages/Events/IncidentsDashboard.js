import { useEffect, useState } from "react";
import { Card, Container, Row, Col, Form, Spinner, Badge } from "react-bootstrap";

const API = "https://api.bevoguard.me/events";

// Status mapping
const STATUS_MAP = {
  active: { label: "Active", color: "success" },
  resolved: { label: "Resolved", color: "secondary" },
  incident: { label: "Incident", color: "danger" },
  unknown: { label: "Unknown", color: "dark" }
};

// Severity mapping (NEW)
const SEVERITY_MAP = {
  low: { label: "Low", color: "success" },
  medium: { label: "Medium", color: "warning" },
  high: { label: "High", color: "danger" },
  severe: { label: "Severe", color: "danger" },
  unknown: { label: "Unknown", color: "secondary" }
};

export default function IncidentsDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [typeFilter, setTypeFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [neighborhoodFilter, setNeighborhoodFilter] = useState("");

  // -------------------- FETCH EVENTS --------------------
  useEffect(() => {
    async function load() {
      setLoading(true);
  
      try {
        let page = 1;
        let allEvents = [];
        let done = false;
  
        while (!done) {
          const res = await fetch(`${API}?page=${page}&per_page=50`);
          const json = await res.json();
  
          const items = json.data || json.items || [];
          if (items.length === 0) break;
  
          allEvents = [...allEvents, ...items];
  
          if (!json.pagination?.has_next) {
            done = true;
          } else {
            page++;
          }
        }
  
        // Last 30 days only
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 30);
  
        const recent = allEvents.filter((ev) => {
          if (!ev.date) return false;
          return new Date(ev.date) >= cutoff;
        });
  
        // Fetch locations for each
        const withLocations = await Promise.all(
          recent.map(async (ev) => {
            try {
              const locRes = await fetch(`${API}/${ev.id}/locations`);
              const locJson = await locRes.json();
              const locName = locJson?.locations?.[0]?.name || "Unknown";
              return { ...ev, location: locName };
            } catch {
              return { ...ev, location: "Unknown" };
            }
          })
        );
  
        setEvents(withLocations);
      } catch (err) {
        console.error("Failed to load events", err);
      } finally {
        setLoading(false);
      }
    }
  
    load();
  }, []);
  

  // -------------------- FILTERED LIST --------------------
  const displayed = events.filter((ev) => {
    if (typeFilter && ev.type !== typeFilter) return false;
    if (severityFilter && ev.severity !== severityFilter) return false;

    if (
      neighborhoodFilter &&
      !ev.location.toLowerCase().includes(neighborhoodFilter.toLowerCase())
    )
      return false;

    return true;
  });

  // -------------------- TOP TYPES --------------------
  const typeCount = {};
  displayed.forEach((ev) => {
    typeCount[ev.type] = (typeCount[ev.type] || 0) + 1;
  });
  const topTypes = Object.entries(typeCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  // -------------------- TIME OF DAY --------------------
  const hourCount = {};
  displayed.forEach((ev) => {
    if (!ev.time) return;
    const hour = parseInt(ev.time.split(":")[0]);
    if (!isNaN(hour)) hourCount[hour] = (hourCount[hour] || 0) + 1;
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

  // -------------------- SEVERITY COUNTS --------------------
  const severityCounts = {
    low: displayed.filter((e) => e.severity === "low").length,
    medium: displayed.filter((e) => e.severity === "medium").length,
    high: displayed.filter((e) => e.severity === "high").length
  };

  // -------------------- STATUS COUNTS --------------------
  const active = displayed.filter((e) => e.status === "active").length;
  const resolved = displayed.filter((e) => e.status === "resolved").length;

  // -------------------- RENDER --------------------
  return (
    <Container className="mt-4">
      <h2 className="mb-3">Incidents Dashboard</h2>
      <p className="text-muted">Live data from BevoGuard API</p>

      {loading ? (
        <div className="text-center py-5" style={{ paddingTop: "120px" }}>
          <Spinner animation="border" variant="primary" />
          <div style={{ marginTop: "15px", fontSize: "1.2rem", color: "#555" }}>
            Fetching live incident data…
          </div>
      </div>
      ) : (
        <>
          {/* SUMMARY ROW */}
          <Row className="mb-4">
            <CardSummary title="Total (Last 30 Days)" value={displayed.length} />
            <CardSummary title="Most Common Type" value={topTypes[0]?.[0] || "N/A"} />
            <CardSeverity severityCounts={severityCounts} />
            <CardStatus active={active} resolved={resolved} />
          </Row>

          {/* TRENDS */}
          <Row className="mb-4">
            <Col md={4}>
              <Card className="p-3 text-center shadow-sm">
                <h5>Peak Crime Hour</h5>
                <h6 className="text-danger">{formatHour(peakHour)}</h6>

                <h5 className="mt-3">Safest Hour</h5>
                <h6 className="text-success">{formatHour(safeHour)}</h6>
              </Card>
            </Col>

            <Col md={4}>
              <Card className="p-3 text-center shadow-sm">
                <h5>Top Crime Types</h5>
                {topTypes.map(([t, c], i) => (
                  <div key={i}>
                    <strong>{i + 1}.</strong> {t} ({c})
                  </div>
                ))}
              </Card>
            </Col>
          </Row>

          {/* FILTERS */}
          <Row className="mb-3">
            <Col md={4}>
              <Form.Control
                placeholder="Search by neighborhood"
                value={neighborhoodFilter}
                onChange={(e) => setNeighborhoodFilter(e.target.value)}
              />
            </Col>

            <Col md={4}>
              <Form.Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="">All Types</option>
                {[...new Set(events.map((e) => e.type))].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Form.Select>
            </Col>

            <Col md={4}>
              <Form.Select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
              >
                <option value="">Severity</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Form.Select>
            </Col>
          </Row>

          {/* EVENT CARDS */}
          <Row xs={1} sm={2} md={3} lg={3} className="g-4">
            {displayed.map((ev) => {
              const statusInfo = STATUS_MAP[ev.status] || STATUS_MAP["unknown"];
              const severityInfo = SEVERITY_MAP[ev.severity] || SEVERITY_MAP["unknown"];

              return (
                <Col key={ev.id}>
                  <Card className="p-3 shadow-sm">
                    <h5>{ev.type}</h5>

                    <div>
                      <strong>Date:</strong> {ev.date}
                    </div>

                    <div>
                      <strong>Location:</strong> {ev.location}
                    </div>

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

/* -------------------- SMALL COMPONENTS -------------------- */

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

function CardSeverity({ severityCounts }) {
  return (
    <Col md={3}>
      <Card className="p-3 text-center shadow-sm">
        <h5>Severity Breakdown</h5>
        <div>Low: {severityCounts.low}</div>
        <div>Medium: {severityCounts.medium}</div>
        <div>High: {severityCounts.high}</div>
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
