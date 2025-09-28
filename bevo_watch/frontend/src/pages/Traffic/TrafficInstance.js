import React from "react";
import { useParams, Link } from "react-router-dom";
import { Container } from "react-bootstrap";

export const trafficData = [
  {
    id: 1,
    location: "I-35 North",
    issue: "Accident",
    severity: "High",
    time: "2025-09-12 08:30",
    status: "Active",
    relatedCrimes: [3],
    relatedAlerts: [2],
    media: {
      map: "https://maps.google.com?q=I-35+North",
      image: "/images/traffic1.jpg",
    },
  },
  {
    id: 2,
    location: "Guadalupe St",
    issue: "Construction",
    severity: "Medium",
    time: "2025-09-19 09:00",
    status: "Ongoing",
    relatedCrimes: [1],
    relatedAlerts: [1],
    media: {
      map: "https://maps.google.com?q=Guadalupe+St",
      image: "/images/traffic2.jpg",
    },
  },
  {
    id: 3,
    location: "MLK Blvd",
    issue: "Heavy Traffic",
    severity: "Low",
    time: "2025-09-20 17:15",
    status: "Resolved",
    relatedCrimes: [2],
    relatedAlerts: [3],
    media: {
      map: "https://maps.google.com?q=MLK+Blvd",
      image: "/images/traffic3.jpg",
    },
  },
];

function TrafficInstance() {
  const { id } = useParams();
  const report = trafficData.find((t) => t.id === parseInt(id));

  if (!report) {
    return (
      <Container className="mt-4">
        <h2>Traffic Report Not Found</h2>
        <p>No traffic report exists for ID {id}.</p>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <h2>Traffic Report - {report.location}</h2>
      <p><strong>Issue:</strong> {report.issue}</p>
      <p><strong>Severity:</strong> {report.severity}</p>
      <p><strong>Time:</strong> {report.time}</p>
      <p><strong>Status:</strong> {report.status}</p>
      <p><strong>Location:</strong> {report.location}</p>

      <h4>Connections</h4>
      <ul>
        <li>
          Related Crimes:{" "}
          {report.relatedCrimes.map((cid) => (
            <Link key={cid} to={`/crime/${cid}`}>Crime #{cid} </Link>
          ))}
        </li>
        <li>
          Related Alerts:{" "}
          {report.relatedAlerts.map((aid) => (
            <Link key={aid} to={`/alerts/${aid}`}>Alert #{aid} </Link>
          ))}
        </li>
      </ul>

      <h4>Media</h4>
      <ul>
        <li><a href={report.media.map} target="_blank" rel="noopener noreferrer">View on Map</a></li>
        <li><img src={report.media.image} alt={report.location} style={{ maxWidth: "300px" }} /></li>
      </ul>
    </Container>
  );
}

export default TrafficInstance;