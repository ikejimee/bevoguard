import { useParams, Link } from "react-router-dom";
import { Container } from "react-bootstrap";

export const locationsData = [
  {
    id: 1,
    name: "West Campus",
    type: "Neighborhood",
    locationId: 1,
    relatedEvents: [3],
    relatedResources: [2],
    lat: 30.289,
    lng: -97.742,
    safetyScore: 72,
    risks: ["Theft", "Noise complaints"],
    media: {
      map: "https://maps.app.goo.gl/HH6BNrbXZGkRK2mBA",
      image: "/images/westcampus.jpg",
    },
  },
  {
    id: 2,
    name: "Downtown Austin",
    type: "Neighborhood",
    locationId: 2,
    relatedEvents: [3],
    relatedResources: [2],
    lat: 30.267,
    lng: -97.743,
    safetyScore: 55,
    risks: ["Traffic accidents", "Robberies"],
    media: {
      map: "https://maps.app.goo.gl/MVKVh9SUNo1zWMHp8",
      image: "/images/downtown.jpg",
    },
  },
  {
    id: 3,
    name: "East Austin",
    type: "Neighborhood",
    locationId: 3,
    relatedEvents: [3],
    relatedResources: [2],
    lat: 30.267,
    lng: -97.743,
    safetyScore: 75,
    risks: ["Theft", "Noise complaints"],
    media: {
      map: "https://maps.app.goo.gl/fSLhQZEbG7GrE3q69",
      image: "/images/eastaustin.jpg",
    },
  },
];

function LocationDetail() {
  const { id } = useParams();
  const location = locationsData.find((l) => l.id === parseInt(id));

  if (!location) return <Container className="mt-4"><h2>Location Not Found</h2></Container>;

  const relatedEvents = location.relatedEvents.map(id => <Link key={id} to={`/events/${id}`}>Event #{id}</Link>);
  const relatedResources = location.relatedResources.map(id => <Link key={id} to={`/resources/${id}`}>Resource #{id}</Link>);

  return (
    <Container className="mt-4">
      <h2>Location Report - {location.name}</h2>
      <p><strong>Type:</strong> {location.type}</p>
      <p><strong>Location:</strong> {location.name}</p>
      <p><strong>Latitude:</strong> {location.lat}</p>
      <p><strong>Longitude:</strong> {location.lng}</p>
      <p><strong>Safety Score:</strong> {location.safetyScore}</p>
      <p><strong>Risks:</strong> {location.risks ? location.risks.join(", ") : "None"}</p>

      <h4>Connections</h4>
      <ul>
        <li>{relatedEvents}</li>
        <li>{relatedResources}</li>
      </ul>

      <h4>Media</h4>
      <ul>
        <li><a href={location.media.map} target="_blank" rel="noopener noreferrer">View on Map</a></li>
        <li><img src={location.media.image} alt={location.issue} style={{ maxWidth: "300px" }} /></li>
      </ul>
    </Container>
    
  );
}

export default LocationDetail;