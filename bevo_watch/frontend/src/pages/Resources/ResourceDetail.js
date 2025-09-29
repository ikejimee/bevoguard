import { useParams, Link } from "react-router-dom";
import { Container } from "react-bootstrap";

export const resourcesData = [
  {
    id: 1,
    title: "Flood Preparedness Guide",
    type: "Checklist",
    resoureceId: 1,
    relatedEvents: [3],
    relatedResources: [2],
    source: "FEMA",
    topics: ["Flood", "Severe Weather"],
    lastUpdated: "2024-08-01",
    media: {
      map: "https://www.google.com/maps",
      image: "https://via.placeholder.com/300",
    },
  },
  {
    id: 2,
    title: "Neighborhood Watch Handbook",
    type: "Guide",
    resoureceId: 2,
    relatedEvents: [3],
    relatedResources: [2],
    source: "Austin PD",
    topics: ["Crime Prevention"],
    lastUpdated: "2023-12-15",
    media: {
      map: "https://www.google.com/maps",
      image: "https://via.placeholder.com/300",
    },
  },
  {
    id: 3,
    title: "Personal Safety Tips",
    type: "Article",
    resoureceId: 3,
    relatedEvents: [3],
    relatedResources: [2],
    source: "Red Cross",
    topics: ["Theft", "Personal Safety"],
    lastUpdated: "2025-08-29",
    media: {
      map: "https://www.google.com/maps",
      image: "https://via.placeholder.com/300",
    },
  },
];

function ResourceDetail() {
  const { id } = useParams();
  const resource = resourcesData.find((r) => r.id === parseInt(id));

  if (!resource) return <Container className="mt-4"><h2>Resource Not Found</h2></Container>;

  const relatedEvents = resource.relatedEvents.map(id => <Link key={id} to={`/events/${id}`}>Event #{id}</Link>);
  const relatedLocations = resource.relatedLocations.map(id => <Link key={id} to={`/locations/${id}`}>Location #{id}</Link>);

  return (
    <Container className="mt-4">
      <h2>Resource - {resource.title}</h2>
      <p><strong>Type:</strong> {resource.type}</p>
      <p><strong>Source:</strong> {resource.source}</p>
      <p><strong>Last Updated:</strong> {resource.lastUpdated}</p>
      <p><strong>Topics:</strong> {resource.topics ? resource.topics.join(", ") : "None"}</p>

      <h4>Connections</h4>
      <ul>
        <li>{relatedEvents}</li>
        <li>{relatedLocations}</li>
      </ul>

      <h4>Media</h4>
      <ul>
        <li><a href={resource.media.map} target="_blank" rel="noopener noreferrer">View on Map</a></li>
        <li><img src={resource.media.image} alt={resource.issue} style={{ maxWidth: "300px" }} /></li>
      </ul>
    </Container>
    
  );
}

export default ResourceDetail;