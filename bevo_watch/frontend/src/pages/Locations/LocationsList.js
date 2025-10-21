import { useEffect, useState } from "react";
import { Table, Container, Spinner, Button } from "react-bootstrap";
import { Link } from "react-router-dom";

function LocationsList() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const baseURL = "http://localhost:5000/api/locations";

  useEffect(() => {
    async function fetchLocations() {
      setLoading(true);
      try {
        const response = await fetch(`${baseURL}?page=${page}&per_page=5`);
        const result = await response.json();
        setLocations(result.data);
        setPagination(result.pagination);
      } catch (err) {
        console.error("Error fetching locations:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchLocations();
  }, [page]);

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <Container className="mt-4">
      <h2>Locations</h2>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Neighborhood</th>
            <th>City</th>
            <th>Safety Score</th>
            <th>Latitude</th>
            <th>Longitude</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {locations.map((l) => (
            <tr key={l.id}>
              <td>{l.id}</td>
              <td>{l.name}</td>
              <td>{l.neighborhood}</td>
              <td>{l.city}</td>
              <td>{l.safety_score}</td>
              <td>{l.latitude}</td>
              <td>{l.longitude}</td>
              <td><Link to={`/locations/${l.id}`}>View</Link></td>
            </tr>
          ))}
        </tbody>
      </Table>

      <div className="d-flex justify-content-between">
        <Button disabled={!pagination.has_prev} onClick={() => setPage(page - 1)}>Previous</Button>
        <p>Page {pagination.page} of {pagination.total_pages}</p>
        <Button disabled={!pagination.has_next} onClick={() => setPage(page + 1)}>Next</Button>
      </div>
    </Container>
  );
}

export default LocationsList;
