import { Table, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { locationsData } from "./LocationDetail";

function LocationsList() {
  return (
    <Container className="mt-4">
      <h2>Locations</h2>
      <p>Total Locations: {locationsData.length}</p>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th data-column="id">ID</th>
            <th data-column="name">Location</th>
            <th data-column="type">Type</th>
            <th data-column="latitude">Latitude</th>
            <th data-column="longitude">Longitude</th>
            <th data-column="safetyScore">Safety Score</th>
            <th data-column="risks">Risks</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {locationsData.map((l) => (
            <tr key={l.id}>
              <td>{l.id}</td>
              <td>{l.name}</td>
              <td>{l.type}</td>
              <td>{l.lat}</td>
              <td>{l.lng}</td>
              <td>{l.safetyScore}</td>
              <td>{l.risks ? l.risks.join(", ") : "None"}</td>
              <td>
                <Link to={`/locations/${l.id}`}>View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

export default LocationsList;