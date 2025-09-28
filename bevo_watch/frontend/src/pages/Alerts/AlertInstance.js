import React from "react";
import { useParams, Link } from "react-router-dom";
import { Container } from "react-bootstrap";

export const alertData = [
  {
    id: 1,
    title: "Severe Weather",
    type: "Weather",
    date: "2025-09-19",
    level: "High",
    description: "Thunderstorm warning",
    status: "Active",
    relatedCrimes: [1],
    relatedTraffic: [2],
    media: {
      map: "https://maps.google.com?q=Campus",
      image: "/images/weather1.jpg",
    },
  },
  {
    id: 2,
    title: "Missing Person",
    type: "Public Safety",
    date: "2025-09-12",
    level: "Medium",
    description: "Amber Alert",
    status: "Investigating",
    relatedCrimes: [3],
    relatedTraffic: [1],
    media: {
      map: "https://maps.google.com?q=MLK+Blvd",
      image: "/images/missing1.jpg",
    },
  },
  {
    id: 3,
    title: "Campus Lockdown",
    type: "Emergency",
    date: "2025-09-20",
    level: "Critical",
    description: "Emergency lockdown",
    status: "Resolved",
    relatedCrimes: [2],
    relatedTraffic: [3],
    media: {
      map: "https://maps.google.com?q=UT+Austin",
      image: "/images/lockdown1.jpg",
    },
  },
];

function AlertInstance() {
  const { id } = useParams();
  const alert = alertData.find((a) => a.id === parseInt(id));

  if (!alert) {
    return (
      <Container className="mt-4">
        <h2>Alert Not Found</h2>
        <p>No alert exists for ID {id}.</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <h2>{alert.title}</h2>
      <p><strong>Type:</strong> {alert.type}</p>
      <p><strong>Date:</strong> {alert.date}</p>
      <p><strong>Level:</strong> {alert.level}</p>
      <p><strong>Description:</strong> {alert.description}</p>
      <p><strong>Status:</strong> {alert.status}</p>

      <h4>Connections</h4>
      <ul>
        <li>
          Related Crimes:{" "}
          {alert.relatedCrimes.map((cid) => (
            <Link key={cid} to={`/crime/${cid}`}>Crime #{cid} </Link>
          ))}
        </li>
        <li>
          Related Traffic:{" "}
          {alert.relatedTraffic.map((tid) => (
            <Link key={tid} to={`/traffic/${tid}`}>Traffic #{tid} </Link>
          ))}
        </li>
      </ul>

      <h4>Media</h4>
      <ul>
        <li><a href={alert.media.map} target="_blank" rel="noopener noreferrer">View on Map</a></li>
        <li><img src={alert.media.image} alt={alert.title} style={{ maxWidth: "300px" }} /></li>
      </ul>
    </Container>
  );
}

export default AlertInstance;