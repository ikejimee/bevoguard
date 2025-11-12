import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { Container, Spinner, Row, Col, Card } from "react-bootstrap";
import MapView from "../../components/MapView";
import HeatMapView from "../../components/HeatmapView";

function LocationDetail() {
  const { id } = useParams();
  const [location, setLocation] = useState(null);
  const [resources, setResources] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const baseURL = "https://api.bevoguard.me";

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // Fetch location info
        const locRes = await fetch(`${baseURL}/locations/${id}`);
        const locData = await locRes.json();
        setLocation(locData.data);

        // Fetch related resources
        const resRes = await fetch(`${baseURL}/locations/${id}/resources`);
        const resData = await resRes.json();
        setResources(resData.resources || resData.data || []);

        // Fetch related events
        const evtRes = await fetch(`${baseURL}/locations/${id}/events`);
        const evtData = await evtRes.json();
        setEvents(evtData.events || evtData.data || []);
      } catch (err) {
        console.error("Error fetching location details:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading)
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );

  if (!location)
    return (
      <Container className="mt-4">
        <h2>Location Not Found</h2>
        <Link to="/locations" className="btn btn-secondary mt-3">
          ← Back to all locations
        </Link>
      </Container>
    );

  return (
    <Container className="mt-4">
      <h2>{location.name}</h2>
      <p><strong>Neighborhood:</strong> {location.neighborhood || "N/A"}</p>
      <p><strong>City:</strong> {location.city}</p>
      <p><strong>Safety Score:</strong> {location.safety_score}</p>
      <p><strong>Type:</strong> {location.type}</p>
      <p><strong>Risk:</strong> {location.risk}</p>

      <Link to="/locations" className="btn btn-secondary mb-4">
        ← Back to all locations
      </Link>

      <h4 style={{ marginTop: "2rem" }}>Location Media</h4>
      <p>
        Explore this area interactively and visualize the frequency of safety incidents below.
      </p>

      <Row className="mt-3">
        <Col md={6}>
          <Card className="mb-3 shadow-sm">
            <Card.Body>
              <Card.Title>🗺️ Interactive Map</Card.Title>
              <MapView />
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="mb-3 shadow-sm">
            <Card.Body>
              <Card.Title>🔥 Heatmap View</Card.Title>
              <HeatMapView />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <h4 style={{ marginTop: "2rem" }}>Connections</h4>
      
      <h5>Related Resources</h5>
      {resources.length ? (
        <ul>
          {resources.map((res) => (
            <li key={res.id}>
              <Link to={`/resources/${res.id}`}>{res.name}</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>No related resources found.</p>
      )}

      <h5>Related Events</h5>
      {events.length ? (
        <ul>
          {events.map((event) => (
            <li key={event.id}>
              <Link to={`/events/${event.id}`}>{event.type} — #{event.id}</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>No related events found.</p>
      )}

      <Link to="/locations" className="btn btn-secondary mb-4">
        ← Back to all locations
      </Link>
    </Container>
  );
}

export default LocationDetail;
