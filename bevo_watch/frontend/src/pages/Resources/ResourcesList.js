import { useEffect, useState } from "react";
import { Table, Container, Spinner, Button } from "react-bootstrap";
import { Link } from "react-router-dom";

function ResourcesList() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const baseURL = "http://localhost:5000/api/resources";

  useEffect(() => {
    async function fetchResources() {
      setLoading(true);
      try {
        const response = await fetch(`${baseURL}?page=${page}&per_page=5`);
        const result = await response.json();
        setResources(result.data || []);
        setPagination(result.pagination || {});
      } catch (err) {
        console.error("Error fetching resources:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchResources();
  }, [page]);

  if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;

  return (
    <Container className="mt-4">
      <h2>Resources</h2>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Topic</th>
            <th>Type</th>
            <th>Source</th>
            <th>Last Updated</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {resources.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{r.title}</td>
              <td>{r.topic || "N/A"}</td>
              <td>{r.type || "N/A"}</td>
              <td>{r.source || "N/A"}</td>
              <td>{r.last_updated ? new Date(r.last_updated).toLocaleDateString() : "N/A"}</td>
              <td><Link to={`/resources/${r.id}`}>View</Link></td>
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

export default ResourcesList;
