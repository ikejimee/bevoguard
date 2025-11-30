import { useEffect, useState } from "react";
import { Card, Container, Row, Col, Form, Spinner, Badge } from "react-bootstrap";

const LOCAL_EVENTS = process.env.PUBLIC_URL + "/data/events1.json";

// Status mapping
const STATUS_MAP = {
  "ACTI": { label: "Active", color: "success" },
  "INA": { label: "Inactive", color: "secondary" },
  "INC": { label: "Incident Reported", color: "danger" },
  "CBA": { label: "Case Being Addressed", color: "warning" },
  "EXMH": { label: "Emergency Mental Health", color: "warning" },
  "UNK": { label: "Unknown", color: "secondary" },
  "DEFAULT": { label: "Unknown", color: "dark" }
};

export default function IncidentsDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [typeFilter, setTypeFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");
  const [neighborhoodFilter, setNeighborhoodFilter] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(true);

  // ----------------------- LOAD DATA -----------------------
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(LOCAL_EVENTS);
        const json = await res.json();
        const list = json || [];

        // Only use the last 30 days
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 30);

        const filtered = list.filter(ev => {
          if (!ev.report_date) return false;
          return new Date(ev.report_date) >= cutoff;
        });

        setEvents(filtered);
      } catch (err) {
        console.error("Failed loading events", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  // ----------------------- NORMALIZE LOCATIONS -----------------------
  function normalizeLocation(str) {
    return str
      .toLowerCase()
      .replace(/^\d+\s*/g, "") // remove street number
      .replace(/street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|lane|ln|court|ct/gi, "")
      .replace(/[^a-z0-9 ]/g, "")
      .trim();
  }

  // Build general area names list
  const allAreas = [...new Set(
    events.map(ev => normalizeLocation(ev.location || "")).filter(x => x.length > 0)
  )];

  // ----------------------- FILTERED EVENTS -----------------------
  const displayed = events.filter(ev => {
    if (typeFilter && ev.crime_type !== typeFilter) return false;
    if (severityFilter && ev.severity !== Number(severityFilter)) return false;

    if (neighborhoodFilter) {
      const locNorm = normalizeLocation(ev.location || "");
      const queryNorm = normalizeLocation(neighborhoodFilter);
      if (!locNorm.includes(queryNorm)) return false;
    }

    return true;
  });

  // ----------------------- TOP CRIME TYPES -----------------------
  function countByType(list) {
    const map = {};
    list.forEach(e => {
      if (!e.crime_type) return;
      map[e.crime_type] = (map[e.crime_type] || 0) + 1;
    });
    return map;
  }

  const crimeFreqAll = countByType(displayed);
  const crimeFreqSorted = Object.entries(crimeFreqAll)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  // ----------------------- TIME OF DAY TREND -----------------------
  function getHour(timeStr) {
    if (!timeStr || isNaN(Number(timeStr))) return null;
    return Math.floor(Number(timeStr) / 100);
  }

  const hourCount = {};

  displayed.forEach(ev => {
    const hr = getHour(ev.report_time);
    if (hr !== null) {
      hourCount[hr] = (hourCount[hr] || 0) + 1;
    }
  });

  let peakHour = null;
  let safeHour = null;

  let maxCount = -1;
  let minCount = Infinity;

  Object.entries(hourCount).forEach(([hour, count]) => {
    hour = Number(hour);
    if (count > maxCount) {
      maxCount = count;
      peakHour = hour;
    }
    if (count < minCount) {
      minCount = count;
      safeHour = hour;
    }
  });

  function formatHour(h) {
    if (h === null) return "N/A";
    const ampm = h >= 12 ? "PM" : "AM";
    const hr = h % 12 || 12;
    return `${hr} ${ampm}`;
  }

  const formattedPeakHour = formatHour(peakHour);
  const formattedSafeHour = formatHour(safeHour);

  // ----------------------- SUMMARY STATS -----------------------
  const total = displayed.length;

  const severityCounts = {
    low: displayed.filter(e => e.severity === 1).length,
    medium: displayed.filter(e => e.severity === 2).length,
    high: displayed.filter(e => e.severity === 3).length,
  };

  const active = displayed.filter(e => e.status === "ACTI").length;
  const resolved = displayed.filter(e => e.status === "INA").length;

  // ----------------------- RENDER -----------------------
  return (
    <Container className="mt-4">
      <h2 className="mb-3">Incidents Dashboard</h2>
      <p className="text-muted">See recent incidents and safety trends in your neighborhood.</p>

      {loading ? (
        <div className="text-center"><Spinner animation="border" /></div>
      ) : (
        <>
          {/* SUMMARY CARDS */}
          <Row className="mb-4">
            <CardSummary title="Total (Last 30 Days)" value={total} />

            <CardSummary
              title="Most Common Type"
              value={crimeFreqSorted[0] ? crimeFreqSorted[0][0] : "N/A"}
            />

            <CardSeverity severityCounts={severityCounts} />
            <CardStatus active={active} resolved={resolved} />
          </Row>

          {/* SAFETY TRENDS */}
          <Row className="mb-4">
            <Col md={4}>
              <Card className="p-3 text-center shadow-sm">
                <h5>Peak Crime Hour</h5>
                <h6 className="text-danger">{formattedPeakHour}</h6>

                <h5 className="mt-3">Safest Hour</h5>
                <h6 className="text-success">{formattedSafeHour}</h6>
              </Card>
            </Col>

            <Col md={4}>
              <Card className="p-3 text-center shadow-sm">
                <h5>Top Crime Types</h5>
                {crimeFreqSorted.length === 0 ? (
                  <div>No data</div>
                ) : (
                  crimeFreqSorted.map(([type, count], idx) => (
                    <div key={idx}>
                      <strong>{idx + 1}.</strong> {type} ({count})
                    </div>
                  ))
                )}
              </Card>
            </Col>
          </Row>

          {/* FILTERS */}
          <Row className="mb-3 position-relative">
            {/* Neighborhood Search */}
            <Col md={4} className="position-relative">
              <Form.Control
                type="text"
                placeholder="Search by area (e.g., Guadalupe, Red River)"
                value={neighborhoodFilter}
                onChange={(e) => {
                  setNeighborhoodFilter(e.target.value);
                  setShowSuggestions(true);
                }}
                autoComplete="off"
              />

              {neighborhoodFilter && showSuggestions && (
                <div
                  className="border rounded bg-white position-absolute mt-1 w-100 shadow-sm"
                  style={{ zIndex: 9999, maxHeight: "200px", overflowY: "auto" }}
                >
                  {allAreas
                    .filter(area =>
                      area.includes(normalizeLocation(neighborhoodFilter))
                    )
                    .slice(0, 10)
                    .map((area, idx) => (
                      <div
                        key={idx}
                        className="p-2"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          setNeighborhoodFilter(area);
                          setShowSuggestions(false);
                        }}
                      >
                        {area.toUpperCase()}
                      </div>
                    ))}
                </div>
              )}
            </Col>

            {/* Crime Type Filter */}
            <Col md={4}>
              <Form.Select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="">Filter by Crime Type</option>
                {[...new Set(events.map(e => e.crime_type))].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Form.Select>
            </Col>

            {/* Severity Filter */}
            <Col md={4}>
              <Form.Select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
              >
                <option value="">Filter by Severity</option>
                <option value="1">Low (1)</option>
                <option value="2">Medium (2)</option>
                <option value="3">High (3)</option>
              </Form.Select>
            </Col>
          </Row>

          {/* EVENT CARDS */}
          <Row xs={1} sm={2} md={3} lg={3} className="g-4">
            {displayed.map(ev => {
              const statusInfo = STATUS_MAP[ev.status] || STATUS_MAP["DEFAULT"];
              return (
                <Col key={ev.incident_number}>
                  <Card className="p-3 shadow-sm">
                    <h5>{ev.crime_type}</h5>

                    <div>
                      <strong>Status:</strong>{" "}
                      <Badge bg={statusInfo.color}>{statusInfo.label}</Badge>
                    </div>

                    <div><strong>Severity:</strong> {ev.severity}</div>
                    <div><strong>Date:</strong> {ev.report_date}</div>
                    <div><strong>Location:</strong> {ev.location || "Unknown"}</div>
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

/* -------------------- REUSABLE COMPONENTS -------------------- */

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
