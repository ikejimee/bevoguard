import React from "react";
import { Card, Row, Col } from "react-bootstrap";

const members = [
  {
    name: "Daniel Nguyen",
    photo: "https://via.placeholder.com/150",
    bio: "Bio goes here",
    responsibilities: "Frontend",
    gitlabUsername: "DanielNguyen5",
  },
  {
    name: "Bethany Aung",
    photo: "https://via.placeholder.com/150",
    bio: "Bio goes here",
    responsibilities: "Frontend",
    gitlabUsername: "bethany.aung",
  },
  {
    name: "Seher Taneja",
    photo: "https://via.placeholder.com/150",
    bio: "Bio goes here",
    responsibilities: "Frontend",
    gitlabUsername: "seher.taneja",
  },
  {
    name: "Gautham Saravanan",
    photo: "https://via.placeholder.com/150",
    bio: "Bio goes here",
    responsibilities: "Frontend",
    gitlabUsername: "gautham.saravanan",
  },
];

function About() {
  const stats = { commits: 0, issues: 0, tests: 0 }; // placeholder, need to derive dynamically, idk how?

  return (
    <div className="container mt-4">
      <h2>About BevoWatch</h2>
      <p>
        BevoWatch is a civic engagement tool for UT Austin students to track neighborhood
        safety, traffic disruptions, and weather alerts.
      </p>
      <a
        href="https://gitlab.com/DanielNguyen5/cs373-fall-2025-55090_04"
        target="_blank"
        rel="noopener noreferrer"
      >
        GitLab Repo
      </a>
      <br />
      <a
        href="https://g5509004-2081470.postman.co/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Postman API
      </a>
      <br />
      <br />

      <h3>Tools Used</h3>
      <ul>
        <li>
          <strong>React-Bootstrap:</strong> Optional styling library used for responsive components like <code>Card</code>, <code>Row</code>, and <code>Col</code>. Not strictly required, but makes layout and UI development faster.
        </li>
        <li>
          <strong>Node.js / Express:</strong> Backend server to fetch GitLab statistics and expose REST endpoints for the frontend.
        </li>
        <li>
          <strong>Fetch API:</strong> Used in the backend and frontend to request data from GitLab and other APIs.
        </li>
        <li>
          <strong>Postman:</strong> Tool to test API endpoints independently.
        </li>
      </ul>

      <h3>Project Overview</h3>
      <p>
        BevoWatch combines official city crime data, live traffic conditions, and real-time
        weather alerts to give UT Austin students a comprehensive view of neighborhood
        hazards. The app promotes civic engagement by making city data accessible and actionable.
      </p>

      <h4>Data Models & Attributes</h4>
      <ul>
        <li>
          <strong>Crime:</strong> type of crime, location, date, severity, active/fixed status
        </li>
        <li>
          <strong>Alerts:</strong> type, severity/urgency, time period, response, status
        </li>
        <li>
          <strong>Construction/Traffic:</strong> location, severity, timestamp, active/resolved, type
        </li>
      </ul>

      <h4>Connections Between Models</h4>
      <ul>
        <li>Crimes causing traffic disruptions</li>
        <li>Weather affecting accidents or incidents</li>
        <li>Alerts linking to crime or traffic issues</li>
      </ul>

      <h4>Media for Each Model</h4>
      <ul>
        <li>Crime: interactive maps, text reports</li>
        <li>Alerts: map view, text alerts</li>
        <li>Construction/Traffic: live traffic maps, congestion visualization</li>
      </ul>

      <h4>Key Questions BevoWatch Answers</h4>
      <ul>
        <li>What recent crimes have been reported in my neighborhood?</li>
        <li>What current traffic hazards might affect my commute?</li>
        <li>Are there any active alerts that pose a safety risk?</li>
      </ul>

      <h3>Team Members</h3>
      <Row>
        {members.map((m, i) => (
          <Col md={3} key={i} className="mb-4">
            <Card>
              <Card.Img variant="top" src={m.photo} />
              <Card.Body>
                <Card.Title>{m.name}</Card.Title>
                <Card.Text>{m.bio}</Card.Text>
                <p>Responsibilities: {m.responsibilities}</p>
                <p>Commits: {stats.commits}</p>
                <p>Issues: {stats.issues}</p>
                <p>Tests: {stats.tests}</p>
                <a
                  href={`https://gitlab.com/${m.gitlabUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitLab Profile
                </a>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}

export default About;
