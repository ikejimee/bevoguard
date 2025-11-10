import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { Container, Spinner, Alert } from "react-bootstrap";
import ResourcesMedia from "../../components/ResourcesMedia";

function ResourceDetail() {
  const { id } = useParams();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const baseURL = "https://api.bevoguard.me/resources";

  useEffect(() => {
    async function fetchResource() {
      setLoading(true);
      try {
        const res = await fetch(`${baseURL}/${id}`);
        if (!res.ok) throw new Error("Resource not found");
        const data = await res.json();
        setResource(data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchResource();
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
      <h2>Resource: {resource.title}</h2>
      <p><strong>Topic:</strong> {resource.topic || "N/A"}</p>
      <p><strong>Type:</strong> {resource.type || "N/A"}</p>
      <p><strong>Source:</strong> {resource.source || "N/A"}</p>
      <p>
        <strong>Last Updated:</strong>{" "}
        {resource.last_updated
          ? new Date(resource.last_updated).toLocaleDateString()
          : "N/A"}
      </p>

      {/* ✅ RESOURCE MEDIA SECTION (the 2 media types) */}
      <h4 style={{ marginTop: "2rem" }}>Resource Media</h4>
      <p>
        This section displays linked PDFs, articles, videos, or images related
        to this safety resource.
      </p>
      <ResourcesMedia />

      <h4>Connections</h4>
      <ul>
        <li><Link to="/events">View Related Events</Link></li>
        <li><Link to="/locations">View Related Locations</Link></li>
      </ul>

      <Link to="/resources">← Back to all resources</Link>
    </Container>
  );
}

export default ResourceDetail;
