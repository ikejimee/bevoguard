import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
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
      <p>
        <strong>Topic:</strong> {resource.topic || "N/A"}
      </p>
      <p>
        <strong>Source:</strong> {resource.source || "N/A"}
      </p>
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
      <p>
        <strong>Description:</strong> {resource.description || "N/A"}
      </p>

      {/* RESOURCE MEDIA SECTION */}
      <h4 style={{ marginTop: "2rem" }}>Resource Media</h4>
      <p>
        This section displays linked PDFs, articles, videos, or images related
        to this safety resource.
      </p>
      <ResourcesMedia />

      {/* CONNECTIONS */}
      <h3 className="mt-5">Connections</h3>

      {/* Related Events */}
      <h4 className="mt-4">Related Events</h4>
      {events.length === 0 && (
        <p className="text-muted">No related events found for this resource.</p>
      )}

      {events.length > 0 &&
        events.slice(0, 10).map((ev) => (
          <div key={ev.id} className="card mb-3 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h5 className="mb-1">{ev.type}</h5>
                  <small className="text-muted">
                    Reported {ev.report_date} at {ev.report_time}
                  </small>
                </div>

                <span
                  className={`badge bg-${
                    ev.severity === "high"
                      ? "danger"
                      : ev.severity === "medium"
                      ? "warning"
                      : "success"
                  }`}
                  style={{ height: "fit-content" }}
                >
                  {ev.severity}
                </span>
              </div>

              <Link
                to={`/events/${ev.id}`}
                className="btn btn-primary btn-sm mt-3"
              >
                View Event
              </Link>
            </div>
          </div>
        ))}

      {/* Related Locations */}
      <h4 className="mt-5">Related Locations</h4>
      {locations.length === 0 && (
        <p className="text-muted">
          No related locations found for this resource.
        </p>
      )}

      {locations.length > 0 &&
        locations.slice(0, 10).map((loc) => (
          <div key={loc.id} className="card mb-3 shadow-sm">
            <div className="card-body">
              <h5 className="mb-1">{loc.name}</h5>
              <p className="text-muted mb-2">
                {loc.address || "No address available"}
              </p>

              <Link
                to={`/locations/${loc.id}`}
                className="btn btn-secondary btn-sm"
              >
                View Location
              </Link>
            </div>
          </div>
        ))}

      <Link to="/resources" className="btn btn-secondary mt-4">
        ← Back to all resources
      </Link>
    </Container>
  );
}

export default ResourceDetail;
