import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Container, Spinner, Alert } from "react-bootstrap";

function ResourceDetail() {
  const { id } = useParams();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5000/api/resources/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Resource not found");
        return res.json();
      })
      .then((data) => setResource(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Container className="mt-4"><Spinner animation="border" /></Container>;
  if (error) return <Container className="mt-4"><Alert variant="danger">{error}</Alert></Container>;
  if (!resource) return <Container className="mt-4"><h2>Resource Not Found</h2></Container>;

  return (
    <Container className="mt-4">
      <h2>Resource - {resource.title}</h2>
      <p><strong>Topic:</strong> {resource.topic || "N/A"}</p>
      <p><strong>Type:</strong> {resource.type || "N/A"}</p>
      <p><strong>Source:</strong> {resource.source || "N/A"}</p>
      <p><strong>Last Updated:</strong> {resource.last_updated ? new Date(resource.last_updated).toLocaleDateString() : "N/A"}</p>

      <h4>Connections</h4>
      <ul>
        <li><Link to={`/events`}>View Related Events</Link></li>
        <li><Link to={`/locations`}>View Related Locations</Link></li>
      </ul>
    </Container>
  );
}

export default ResourceDetail;
