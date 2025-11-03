import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { Container, Spinner, Alert } from "react-bootstrap";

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

  if (loading) return <Container className="mt-4"><Spinner animation="border" /></Container>;
  if (error) return <Container className="mt-4"><Alert variant="danger">{error}</Alert></Container>;
  if (!event) return <Container className="mt-4"><h2>Event Not Found</h2></Container>;

  return (
    <Container className="mt-4">
      <h2>Event #{event.id} - {event.type}</h2>
      <p><strong>Description:</strong> {event.description || "N/A"}</p>
      <p><strong>Severity:</strong> {event.severity || "N/A"}</p>
      <p><strong>Status:</strong> {event.status || "N/A"}</p>
      <p><strong>Date:</strong> {event.date_to}</p>

      <h4>Connections</h4>
      <ul>
        <li><Link to="/resources">View Related Resources</Link></li>
        <li><Link to="/locations">View Related Locations</Link></li>
      </ul>
      <Link to="/events">← Back to all events</Link>
    </Container>
  );
}

export default EventDetail;
