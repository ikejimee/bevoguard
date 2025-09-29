import { useParams, Link } from "react-router-dom";
import { Container } from "react-bootstrap";

export const eventsData = [
  {
    id: 1,
    type: "Traffic Accident",
    dateTime: "2025-09-20 / 14:30:00",
    location: "5th St & University Ave",
    eventId: 1,
    relatedLocations: [3],
    relatedResources: [2],
    severity: "High",
    status: "Resolved",
    media: {
      map: "https://www.google.com/maps",
      image: "https://via.placeholder.com/300",
    },
  },
  {
    id: 2,
    type: "Flood Warning",
    dateTime: "2025-09-25 / 10:00:00",
    location: "Waller Creek",
    eventId: 2,
    relatedLocations: [3],
    relatedResources: [2],
    severity: "Severe",
    status: "Active",
    media: {
      map: "https://www.google.com/maps",
      image: "https://via.placeholder.com/300",
    },
  },
  {
    id: 3,
    type: "Traffic",
    dateTime: "2025-09-22 / 11:30:00",
    location: "Guadalupe Street",
    eventId: 2,
    relatedLocations: [3],
    relatedResources: [2],
    severity: "Low",
    status: "Active",
    media: {
      map: "https://www.google.com/maps",
      image: "https://via.placeholder.com/300",
    },
  },
];


function EventDetail() {
  const { id } = useParams();
  const event = eventsData.find((e) => e.id === parseInt(id));

  if (!event) return <Container className="mt-4"><h2>Event Not Found</h2></Container>;

  const relatedLocations = event.relatedLocations.map(id => <Link key={id} to={`/locations/${id}`}>Location #{id}</Link>);
  const relatedResources = event.relatedResources.map(id => <Link key={id} to={`/resources/${id}`}>Resource #{id}</Link>);

  return (
    <Container className="mt-4">
      <h2>Event Report - {event.location}</h2>
      <p><strong>Type:</strong> {event.type}</p>
      <p><strong>Location:</strong> {event.location}</p>
      <p><strong>Severity:</strong> {event.severity}</p>
      <p><strong>Date/Time:</strong> {event.dateTime}</p>
      <p><strong>Status:</strong> {event.status}</p>

      <h4>Connections</h4>
      <ul>
        <li>{relatedLocations}</li>
        <li>{relatedResources}</li>
      </ul>

      <h4>Media</h4>
      <ul>
        <li><a href={event.media.map} target="_blank" rel="noopener noreferrer">View on Map</a></li>
        <li><img src={event.media.image} alt={event.issue} style={{ maxWidth: "300px" }} /></li>
      </ul>
    </Container>
    
  );
}

export default EventDetail;