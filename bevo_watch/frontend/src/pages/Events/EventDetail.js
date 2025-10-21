import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Container, Spinner, Alert } from "react-bootstrap";

function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:5000/api/events/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Event not found");
        return res.json();
      })
      .then((data) => setEvent(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Container className="mt-4"><Spinner animation="border" /></Container>;
  if (error) return <Container className="mt-4"><Alert variant="danger">{error}</Alert></Container>;
  if (!event) return <Container className="mt-4"><h2>Event Not Found</h2></Container>;

  return (
    <Container className="mt-4">
      <h2>Event Report - #{event.id}</h2>
      <p><strong>Type:</strong> {event.event_type}</p>
      <p><strong>Description:</strong> {event.description || "None"}</p>
      <p><strong>Severity:</strong> {event.severity || "N/A"}</p>
      <p><strong>Date:</strong> {event.date ? new Date(event.date).toLocaleString() : "N/A"}</p>

      <h4>Connections</h4>
      <ul>
        <li><Link to={`/resources`}>View Related Resources</Link></li>
        <li><Link to={`/locations`}>View Related Locations</Link></li>
      </ul>
    </Container>
  );
}

export default EventDetail;
