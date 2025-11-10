import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { Container, Spinner, Alert, Row, Col, Card } from "react-bootstrap";
import SatelliteImageView from "../../components/SatelliteImageView";
import WeatherWidget from "../../components/WeatherWidget";

function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const baseURL = "https://api.bevoguard.me/events";

  useEffect(() => {
    async function fetchEvent() {
      setLoading(true);
      try {
        const res = await fetch(`${baseURL}/${id}`);
        if (!res.ok) throw new Error("Event not found");
        const data = await res.json();
        setEvent(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchEvent();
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

  return (
    <Container className="mt-4">
      <h2>
        Event #{event.id} — {event.type}
      </h2>
      <p>
        <strong>Description:</strong> {event.description || "N/A"}
      </p>
      <p>
        <strong>Severity:</strong> {event.severity || "N/A"}
      </p>
      <p>
        <strong>Status:</strong> {event.status || "N/A"}
      </p>
      <p>
        <strong>Date:</strong> {event.date_to || "N/A"}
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
                location={event.location_name || "Austin"}
                date={event.date_to || event.date_from}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <h4 style={{ marginTop: "2rem" }}>Connections</h4>
      <ul>
        <li>
          <Link to="/resources">View Related Resources</Link>
        </li>
        <li>
          <Link to="/locations">View Related Locations</Link>
        </li>
      </ul>

      <Link to="/events" className="btn btn-secondary mb-4">
        ← Back to all events
      </Link>
    </Container>
  );
}

export default EventDetail;
