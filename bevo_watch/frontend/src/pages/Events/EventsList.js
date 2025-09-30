import { Table, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { eventsData } from "./EventDetail";

function EventsList() {
  return (
    <Container className="mt-4">
      <h2>Events</h2>
      <p>Total Events: {eventsData.length}</p>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th data-column="id">ID</th>
            <th data-column="type">Type</th>
            <th data-column="dateTime">Date/Time</th>
            <th data-column="location">Location</th>
            <th data-column="severity">Severity</th>
            <th data-column="status">Status</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {eventsData.map((e) => (
            <tr key={e.id}>
              <td>{e.id}</td>
              <td>{e.type}</td>
              <td>{e.dateTime}</td>
              <td>{e.location}</td>
              <td>{e.severity}</td>
              <td>{e.status}</td>
              <td>
                <Link to={`/events/${e.id}`}>View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

export default EventsList;