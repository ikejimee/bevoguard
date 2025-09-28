import React from "react";
import { Table, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { trafficData } from "./TrafficInstance";

function TrafficPage() {
  return (
    <Container className="mt-4">
      <h2>Traffic Reports</h2>
      <p>Total Traffic Reports: {trafficData.length}</p>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th data-column="id">ID</th>
            <th data-column="location">Location</th>
            <th data-column="issue">Issue</th>
            <th data-column="severity">Severity</th>
            <th data-column="time">Time</th>
            <th data-column="status">Status</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {trafficData.map((t) => (
            <tr key={t.id}>
              <td>{t.id}</td>
              <td>{t.location}</td>
              <td>{t.issue}</td>
              <td>{t.severity}</td>
              <td>{t.time}</td>
              <td>{t.status}</td>
              <td><Link to={`/traffic/${t.id}`}>View</Link></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

export default TrafficPage;
