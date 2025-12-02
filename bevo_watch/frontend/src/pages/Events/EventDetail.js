import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Container, Spinner, Alert, Row, Col, Card } from "react-bootstrap";
import SatelliteImageView from "../../components/SatelliteImageView";
import WeatherWidget from "../../components/WeatherWidget";

function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [resources, setResources] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const eventURL = "https://api.bevoguard.me/events";

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // Fetch main event
        const eventRes = await fetch(`${eventURL}/${id}`);
        if (!eventRes.ok) throw new Error("Event not found");
        const eventData = await eventRes.json();
        setEvent(eventData.data);

        // Fetch related resources
        const resRes = await fetch(`${eventURL}/${id}/resources`);
        if (resRes.ok) {
          const resData = await resRes.json();
          setResources(resData.resources || []);
        }

        // Fetch related locations
        const locRes = await fetch(`${eventURL}/${id}/locations`);
        if (locRes.ok) {
          const locData = await locRes.json();
          // Set the single location object
          setLocations(locData.location ? [locData.location] : []);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  if (loading)
    return (
      <Container className="mt-4 text-center">
        <Spinner animation="border" />
      </Container>
    );

  if (error)
    return (
      <Container className="mt-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );

  if (!event)
    return (
      <Container className="mt-4">
        <h2>Event Not Found</h2>
        <Link to="/events" className="btn btn-secondary mt-3">
          ← Back to all events
        </Link>
      </Container>
    );

  const resolvedLocation =
    event.location_name ||
    event.location ||
    event.address ||
    event.street ||
    (locations.length > 0 ? locations[0].name : null) ||
    "University of Texas at Austin";

  return (
    <Container className="mt-4">
      <h2>
        Event #{event.id} — {event.type} at {event.location_raw}, {event.date}
      </h2>
      <p>
        <strong>Time:</strong> {event.time || "N/A"}
      </p>
      <p>
        <strong>Date:</strong> {event.date || "N/A"}
      </p>
      <p>
        <strong>Location:</strong> {event.location_raw || "N/A"}
      </p>
      <p>
        <strong>Severity:</strong> {event.severity || "N/A"}
      </p>
      <p>
        <strong>Status:</strong> {event.status || "N/A"}
      </p>
      <p>
        <strong>Reported Date:</strong> {event.report_date || "N/A"}
      </p>
      <p>
        <strong>Reported Time:</strong> {event.report_time || "N/A"}
      </p>

      <h4 style={{ marginTop: "2rem" }}>Event Media</h4>
      <p>
        Explore the area where this event occurred with live satellite imagery
        and current weather updates.
      </p>

      <Row className="mt-3">
        <Col md={6}>
          <Card className="mb-3 shadow-sm">
            <Card.Body>
              <Card.Title>🌍 Satellite View</Card.Title>
              <SatelliteImageView location={event.location_name || "Austin"} />
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="mb-3 shadow-sm">
            <Card.Body>
              <Card.Title>☁️ Weather Conditions</Card.Title>
              <WeatherWidget
                location={resolvedLocation}
                date={event.occur_date || event.date || event.report_date}
                time={event.occur_time || event.time || event.report_time}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <h4 style={{ marginTop: "2rem" }}>Connections</h4>

      {/* Related Resources */}
      <h5 className="mt-3">Related Resources</h5>

      {resources.length === 0 && (
        <p className="text-muted">No related resources found for this event.</p>
      )}

      <Row className="mt-2">
        {resources.slice(0, 8).map((r) => (
          <Col md={6} key={r.id} className="mb-3">
            <Card className="shadow-sm h-100">
              <Card.Body>
                <Card.Title style={{ fontSize: "1.05rem" }}>
                  {r.title || "Untitled Resource"}
                </Card.Title>

                <Card.Subtitle className="text-muted mb-2">
                  {r.source || "Unknown source"}
                </Card.Subtitle>

                <Card.Text style={{ fontSize: "0.9rem" }}>
                  {(r.description || "").slice(0, 140)}...
                </Card.Text>

                <Link
                  to={`/resources/${r.id}`}
                  className="btn btn-primary btn-sm"
                >
                  View Resource
                </Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <h5 className="mt-3">Related Locations</h5>

      {locations.length === 0 && (
        <p className="text-muted">No related locations found for this event.</p>
      )}

      <Row className="mt-2">
        {locations.map((loc) => (
          <Col md={6} key={loc.id} className="mb-3">
            <Card className="shadow-sm h-100">
              <Card.Body>
                <Card.Title style={{ fontSize: "1.05rem" }}>
                  {loc.name || "Unnamed Location"}
                </Card.Title>

                <Card.Subtitle className="text-muted mb-2">
                  {loc.risk || "No risk info"}
                </Card.Subtitle>

                <Card.Text style={{ fontSize: "0.9rem" }}>
                  Crime Rate: {loc.crime_rate ?? "N/A"}, Safety Score:{" "}
                  {loc.safety_score ?? "N/A"}
                </Card.Text>

                <Link
                  to={`/locations/${loc.id}`}
                  className="btn btn-primary btn-sm"
                >
                  View Location
                </Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Link to="/events" className="btn btn-secondary mb-4">
        ← Back to all events
      </Link>
    </Container>
  );
}

export default EventDetail;
