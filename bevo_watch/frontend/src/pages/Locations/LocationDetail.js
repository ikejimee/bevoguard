import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { Container, Spinner, Row, Col, Card } from "react-bootstrap";
import MapView from "../../components/MapView";
import HeatMapView from "../../components/HeatmapView";

function LocationDetail() {
  const { id } = useParams();
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const baseURL = "https://api.bevoguard.me/locations";

  useEffect(() => {
    async function fetchLocation() {
      setLoading(true);
      try {
        const response = await fetch(`${baseURL}/${id}`);
        const result = await response.json();
        setLocation(result.data);
      } catch (err) {
        console.error("Error fetching location:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchLocation();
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
      <ul>
        <li>
          <Link to="/resources">View Related Resources</Link>
        </li>
        <li>
          <Link to="/events">View Related Events</Link>
        </li>
      </ul>

      <Link to="/locations" className="btn btn-secondary mb-4">
        ← Back to all locations
      </Link>
    </Container>
  );
}

export default LocationDetail;
