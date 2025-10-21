import { useEffect, useState } from "react";
import { Table, Container, Spinner, Button } from "react-bootstrap";
import { Link } from "react-router-dom";

function EventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const baseURL = "http://localhost:5000/api/events";

  useEffect(() => {
    async function fetchEvents() {
      setLoading(true);
      try {
        const response = await fetch(`${baseURL}?page=${page}&per_page=5`);
        const result = await response.json();
        setEvents(result.data || []);
        setPagination(result.pagination || {});
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, [page]);

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <Container className="mt-4">
      <h2>Events</h2>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Type</th>
            <th>Date/Time</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id}>
              <td>{e.id}</td>
              <td>{e.event_type}</td>
              <td>{e.date ? new Date(e.date).toLocaleString() : "N/A"}</td>
              <td>{e.severity || "N/A"}</td>
              <td>{e.status || "N/A"}</td>
              <td><Link to={`/events/${e.id}`}>View</Link></td>
            </tr>
          ))}
        </tbody>
      </Table>

      <div className="d-flex justify-content-between">
        <Button disabled={!pagination.has_prev} onClick={() => setPage(page - 1)}>Previous</Button>
        <p>Page {pagination.page || 1} of {pagination.total_pages || 1}</p>
        <Button disabled={!pagination.has_next} onClick={() => setPage(page + 1)}>Next</Button>
      </div>
    </Container>
  );
}

export default EventsList;
