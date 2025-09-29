import React, { useState, useEffect } from "react";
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
  const [stats, setStats] = useState({ commits: 0, issues: 0, tests: 0 });

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch("http://localhost:5050/gitlab/statistics");

        if (!response.ok) {
          throw new Error("Failed to fetch stats");
        }
        
        const data = await response.json();
        setStats(data); // updates commits, issues, tests
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    }

    fetchStats();
  }, []);

  return (
    <div className="container mt-4">
      <h2>About BevoWatch</h2>
      <p>
        BevoWatch is a web application designed to help new Texas residents like students
        new to a city or elderly populations to track and understand safety issues in their neighborhoods.
        By combining official city incident data, alerts, and curated safety resources, BevoWatch provides a
        centralized, accessible platform. Users can stay informed about events, access safety guides, and
        explore locations with safety scores to make informed decisions.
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

      <h4>Models & Attributes</h4>
      <ul>
        <li><strong>Location:</strong> Name, Type (street/neighborhood), Latitude/Longitude, Safety score, Common area risks</li>
        <li><strong>Event:</strong> Type of event, Date/Time, Location, Severity level, Status</li>
        <li><strong>Resource:</strong> Title, Type, Source, Topics, Last updated</li>
      </ul>

      <h4>Connections Between Models</h4>
      <ul>
        <li>Locations suggest resources based on common risks</li>
        <li>Events occur at specific locations and link to relevant resources</li>
        <li>Resources are linked to events and locations to guide preparedness</li>
      </ul>

      <h4>Media Types per Model</h4>
      <ul>
        <li>Location: Interactive maps, heat zone maps, charts/tables of incidents</li>
        <li>Event: Interactive maps, text descriptions/reports, URLs to official alerts</li>
        <li>Resource: Linked PDFs/articles, images, videos</li>
      </ul>

      <h4>Key Questions BevoWatch Answers</h4>
      <ul>
        <li>How safe is this neighborhood compared to others?</li>
        <li>What incidents have recently occurred near me?</li>
        <li>What resources can help me prepare for or respond to these risks?</li>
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
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}

export default About;
