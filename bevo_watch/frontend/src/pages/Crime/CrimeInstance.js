import React from "react";
import { useParams, Link } from "react-router-dom";
import { Container } from "react-bootstrap";

// Sample data with 5 attributes + connections + media
export const crimeData = [
  {
    id: 1,
    type: "Vandalim",
    location: "Guadalupe St",
    date: "2025-09-19",
    severity: "Low",
    status: "Active",
    relatedTraffic: [2],
    relatedAlerts: [1],
    media: {
      map: "https://maps.google.com?q=Guadalupe+St",
      photo: "/images/theft1.jpg",
    },
  },
  {
    id: 2,
    type: "Assault",
    location: "MLK Blvd",
    date: "2025-09-20",
    severity: "High",
    status: "Investigating",
    relatedTraffic: [3],
    relatedAlerts: [3],
    media: {
      map: "https://maps.google.com?q=MLK+Blvd",
      photo: "/images/assault1.jpg",
    },
  },
  {
    id: 3,
    type: "Theft",
    location: "21st St",
    date: "2025-09-12",
    severity: "Medium",
    status: "Closed",
    relatedTraffic: [1],
    relatedAlerts: [2],
    media: {
      map: "https://maps.google.com?q=21st+St",
      photo: "/images/burglary1.jpg",
    },
  },
];

function CrimeInstance() {
  const { id } = useParams();
  const crime = crimeData.find((c) => c.id === parseInt(id));

  if (!crime) {
    return (
      <Container className="mt-4">
        <h2>Crime Report Not Found</h2>
        <p>No crime exists for ID {id}.</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <h2>{crime.type} Report</h2>
      
      <p><strong>Type:</strong> {crime.type}</p>
      <p><strong>Location:</strong> {crime.location}</p>
      <p><strong>Date:</strong> {crime.date}</p>
      <p><strong>Severity:</strong> {crime.severity}</p>
      <p><strong>Status:</strong> {crime.status}</p>

      <h4>Connections</h4>
      <ul>
        <li>
          Related Traffic Reports:{" "}
          {crime.relatedTraffic.map((tid) => (
            <Link key={tid} to={`/traffic/${tid}`}>Traffic #{tid} </Link>
          ))}
        </li>
        <li>
          Related Alerts:{" "}
          {crime.relatedAlerts.map((aid) => (
            <Link key={aid} to={`/alerts/${aid}`}>Alert #{aid} </Link>
          ))}
        </li>
      </ul>

      <h4>Media</h4>
      <ul>
        <li><a href={crime.media.map} target="_blank" rel="noopener noreferrer">View on Map</a></li>
        <li><img src={crime.media.photo} alt={`${crime.type}`} style={{ maxWidth: "300px" }} /></li>
      </ul>
    </Container>
  );
}

export default CrimeInstance;