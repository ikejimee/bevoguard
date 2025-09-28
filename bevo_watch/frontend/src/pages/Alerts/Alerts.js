import React from "react";
import { Table, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { alertData } from "./AlertInstance"; 

function AlertsPage() {
  return (
    <Container className="mt-4">
      <h2>Alerts</h2>
      <p>Total Alerts: {alertData.length}</p>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th data-column="id">ID</th>
            <th data-column="title">Title</th>
            <th data-column="type">Type</th>
            <th data-column="date">Date</th>
            <th data-column="level">Level</th>
            <th data-column="status">Status</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {alertData.map((a) => (
            <tr key={a.id}>
              <td>{a.id}</td>
              <td>{a.title}</td>
              <td>{a.type}</td>
              <td>{a.date}</td>
              <td>{a.level}</td>
              <td>{a.status}</td>
              <td>
                <Link to={`/alerts/${a.id}`}>View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

export default AlertsPage;
