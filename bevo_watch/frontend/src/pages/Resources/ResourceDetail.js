import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { Container, Spinner, Alert } from "react-bootstrap";
import ResourcesMedia from "../../components/ResourcesMedia";

function ResourceDetail() {
  const { id } = useParams();
  const [resource, setResource] = useState(null);
  const [events, setEvents] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const baseURL = "https://api.bevoguard.me/resources";

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // Fetch main resource
        const resRes = await fetch(`${baseURL}/${id}`);
        if (!resRes.ok) throw new Error("Resource not found");
        const resData = await resRes.json();
        setResource(resData.data);

        // Fetch related events
        const eventsRes = await fetch(`${baseURL}/${id}/events`);
        if (eventsRes.ok) {
          const eventsData = await eventsRes.json();
          setEvents(eventsData.events || []);
        }

        // Fetch related locations
        const locRes = await fetch(`${baseURL}/${id}/locations`);
        if (locRes.ok) {
          const locData = await locRes.json();
          setLocations(locData.locations || []);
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

  if (!resource)
    return (
      <Container className="mt-4">
        <h2>Resource Not Found</h2>
      </Container>
    );

  return (
    <Container className="mt-4">
      <h2>
        Resource #{resource.id} — {resource.title}
      </h2>
      <p><strong>Topic:</strong> {resource.topic || "N/A"}</p>
      <p><strong>Source:</strong> {resource.source || "N/A"}</p>
      <p>
        <strong>Published Date:</strong>{" "}
        {resource.published
          ? new Date(resource.published).toLocaleDateString()
          : "N/A"}
      </p>
      <p>
        <strong>Published time:</strong>{" "}
        {resource.published
          ? new Date(resource.published).toLocaleTimeString()
          : "N/A"}
      </p>
      <p><strong>Description:</strong> {resource.description || "N/A"}</p>

      {/* RESOURCE MEDIA SECTION */}
      <h4 style={{ marginTop: "2rem" }}>Resource Media</h4>
      <p>
        This section displays linked PDFs, articles, videos, or images related
        to this safety resource.
      </p>
      <ResourcesMedia />

      <h4 style={{ marginTop: "2rem" }}>Connections</h4>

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

      <h5>Related Locations</h5>
      {locations.length ? (
        <ul>
          {locations.map((loc) => (
            <li key={loc.id}>
              <Link to={`/locations/${loc.id}`}>{loc.name}</Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>No related locations found.</p>
      )}

      <Link to="/resources" className="btn btn-secondary mt-4">
        ← Back to all resources
      </Link>
    </Container>
  );
}

export default ResourceDetail;
