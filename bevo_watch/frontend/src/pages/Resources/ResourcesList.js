import { Table, Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import { resourcesData } from "./ResourceDetail";

function ResourcesList() {
  return (
    <Container className="mt-4">
      <h2>Resources</h2>
      <p>Total Resources: {resourcesData.length}</p>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th data-column="id">ID</th>
            <th data-column="title">Title</th>
            <th data-column="type">Type</th>
            <th data-column="source">Source</th>
            <th data-column="topics">Topics</th>
            <th data-column="lastUpdated">Last Updated</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          {resourcesData.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{r.title}</td>
              <td>{r.type}</td>
              <td>{r.source}</td>
              <td>{r.topics ? r.topics.join(", ") : "None"}</td>
              <td>{r.lastUpdated}</td>
              <td>
                <Link to={`/resources/${r.id}`}>View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

export default ResourcesList;