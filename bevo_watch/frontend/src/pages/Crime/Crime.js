import React from "react";
import { Table, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { crimeData } from "./CrimeInstance"; 

function CrimePage() {
  return (
    <Container className="mt-4">
      <h2>Crime Reports</h2>
      <p>Total Crime Reports: {crimeData.length}</p>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th data-column="id">ID</th>
            <th data-column="type">Type</th>
            <th data-column="location">Location</th>
            <th data-column="date">Date</th>
            <th data-column="severity">Severity</th>
            <th data-column="status">Status</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {crimeData.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.type}</td>
              <td>{c.location}</td>
              <td>{c.date}</td>
              <td>{c.severity}</td>
              <td>{c.status}</td>
              <td>
                <Link to={`/crime/${c.id}`}>View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

export default CrimePage;