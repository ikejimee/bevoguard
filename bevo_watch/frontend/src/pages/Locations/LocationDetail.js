import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { Container, Spinner } from "react-bootstrap";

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

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;
  if (!location) return <Container className="mt-4"><h2>Location Not Found</h2></Container>;

  return (
    <Container className="mt-4">
      <h2>{location.name}</h2>
      <p><strong>Neighborhood:</strong> {location.neighborhood}</p>
      <p><strong>City:</strong> {location.city}</p>
      <p><strong>Safety Score:</strong> {location.safety_score}</p>
      <p><strong>Type:</strong> {location.type}</p>
      <p><strong>Risk:</strong> {location.risk}</p>
      <Link to="/locations">← Back to all locations</Link>
    </Container>
  );
}

export default LocationDetail;
