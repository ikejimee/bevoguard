import React, { useState, useEffect } from "react";
import { Card, Row, Col } from "react-bootstrap";
import "../styles/members.css";

const members = [
  {
    name: "Daniel Nguyen",
    photo: "/images/daniel.jpg",
    bio: "Sophomore Computer Science student",
    responsibilities: "Backend and Frontend",
    gitlabUsername: "danieln.guyen",
  },
  {
    name: "Bethany Aung",
    photo: "/images/bethany.jpg",
    bio: "Sophomore Computer Science student",
    responsibilities: "Backend",
    gitlabUsername: "bethany.aung",
  },
  {
    name: "Seher Taneja",
    photo: "/images/seher.png",
    bio: "Junior Computer Science student",
    responsibilities: "Backend",
    gitlabUsername: "seher.taneja",
  },
  {
    name: "Gautham Saravanan",
    photo: "/images/gautham.png",
    bio: "Junior Computer Science and Math student",
    responsibilities: "Frontend",
    gitlabUsername: "gautham.saravanan",
  },
];

function About() {
  const [memberStats, setMemberStats] = useState({
    "Daniel Nguyen": {
      username: "danieln.guyen",
      gitlabAuthor: "Daniel Nguyen",
      gitlabAuthor: ["Daniel Nguyen", "hii123987"],
      commits: 0,
      issues: 0,
      tests: 24,
    },
    "Bethany Aung": {
      username: "bethany.aung",
      gitlabAuthor: "Bethany",
      commits: 0,
      issues: 0,
      tests: 6,
    },
    "Seher Taneja": {
      username: "seher.taneja",
      gitlabAuthor: "Seher Taneja",
      commits: 0,
      issues: 0,
      tests: 6,
    },
    "Gautham Saravanan": {
      username: "gautham.saravanan",
      gitlabAuthor: ["Gautham Saravanan", "Gautham"],
      commits: 0,
      issues: 0,
      tests: 22,
    },
  });

  const [projectStats, setProjectStats] = useState({
    totalCommits: 0,
    totalIssues: 0,
    totalMRs: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        const PROJECT_ID = process.env.REACT_APP_PROJECT_ID || "76036099";
        const TOKEN = process.env.REACT_APP_GITLAB_TOKEN;
  
        const headers = {
          Accept: "application/json",
          ...(TOKEN && { "PRIVATE-TOKEN": TOKEN }),
        };
  
        // helper to fetch all pages from GitLab
        async function fetchAllPages(url) {
          let page = 1;
          const results = [];
  
          while (true) {
            const response = await fetch(`${url}&page=${page}`, { headers });
            const data = await response.json();
  
            if (!data.length) break; // stop when no more data
            results.push(...data);
            page++;
          }
  
          return results;
        }
  
        const updated = Object.fromEntries(
          Object.entries(memberStats).map(([name, data]) => [
            name,
            { ...data, commits: 0, issues: 0 },
          ])
        );
  
        // 🔹 Fetch ALL commits across pages
        const commitsData = await fetchAllPages(
          `https://gitlab.com/api/v4/projects/${PROJECT_ID}/repository/commits?per_page=100`
        );
  
        // reset commit counts
        for (const name in updated) updated[name].commits = 0;
  
        // count commits per member
        for (const commit of commitsData) {
          const authorName = (commit.author_name || "").toLowerCase().trim();
          const authorEmail = (commit.author_email || "").toLowerCase().trim();
  
          for (const name in updated) {
            const authorKeys = Array.isArray(updated[name].gitlabAuthor)
              ? updated[name].gitlabAuthor.map((k) => k.toLowerCase().trim())
              : [updated[name].gitlabAuthor.toLowerCase().trim()];
            const usernameKey = updated[name].username.toLowerCase().trim();
  
            if (
              authorKeys.includes(authorName) ||
              authorKeys.some((k) => authorName.includes(k)) ||
              authorEmail.includes(usernameKey)
            ) {
              updated[name].commits++;
            }
          }
        }
  
        const PROJECT_IDS = ["76036099", "74742654"];
  
        let issuesData = [];
  
        for (const id of PROJECT_IDS) {
          const repoIssues = await fetchAllPages(
            `https://gitlab.com/api/v4/projects/${id}/issues?per_page=100`
          );
          issuesData = [...issuesData, ...repoIssues];
        }
  
        console.log("Total combined issues:", issuesData.length);
  
        // reset issue counts
        for (const name in updated) updated[name].issues = 0;
  
        // count issues by author username
        for (const issue of issuesData) {
          const issueAuthor = (issue.author?.username || "")
            .toLowerCase()
            .trim();
  
          for (const name in updated) {
            if (issueAuthor === updated[name].username.toLowerCase().trim()) {
              updated[name].issues++;
            }
          }
        }
  
        const mergeRequests = await fetchAllPages(
          `https://gitlab.com/api/v4/projects/${PROJECT_ID}/merge_requests?per_page=100`
        );
  
        setProjectStats({
          totalCommits: commitsData.length,
          totalIssues: issuesData.length,
          totalMRs: mergeRequests.length,
        });
  
        setMemberStats(updated);
  
        console.log("✅ Final member stats:", updated);
        console.log(`Total commits fetched: ${commitsData.length}`);
        console.log(`Total issues fetched: ${issuesData.length}`);
      } catch (error) {
        console.error("❌ Error fetching GitLab stats:", error);
      }
    }
  
    fetchStats();
  }, []);
  
  return (
    <div className="container mt-4" style={{ paddingBottom: "50px" }}>
      <h2>About BevoGuard</h2>
      <p>
        BevoGuard is a web application designed to help new Austin residents -
        such as UT students unfamiliar with the city or elderly community
        members - better understand safety conditions in their neighborhoods. By
        combining official Austin incident data, real-time alerts, and curated
        news articles related to local safety, BevoGuard provides a centralized
        and accessible platform for staying informed. Users can track recent
        events across the city, view neighbourhood-level safety scores, and
        explore news resources that provide context and updates, helping them
        make more confident and informed decisions about where they live, study,
        and travel.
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
        href="https://documenter.getpostman.com/view/48831577/2sB3QFRCmp"
        target="_blank"
        rel="noopener noreferrer"
      >
        Postman API
      </a>
      <br />
      <br />

      <h4>Tools Used</h4>
      <ul>
        <li>
          <strong>React-Bootstrap:</strong> Optional styling library used for
          responsive components like Card, Row, and Col. Not strictly required,
          but makes layout and UI development faster.
        </li>
        <li>
          <strong>Node.js / Express:</strong> Backend server to fetch GitLab
          statistics and expose REST endpoints for the frontend.
        </li>
        <li>
          <strong>Fetch API:</strong> Used in the backend and frontend to
          request data from GitLab and other APIs.
        </li>
        <li>
          <strong>Postman:</strong> Tool to test API endpoints independently.
        </li>
        <li>
          <strong>Flask + SQLAlchemy:</strong> Backend framework and ORM used
          for managing BevoGuard’s event, location, and resource data models,
          providing RESTful API routes, pagination, and relational mapping.
        </li>
        <li>
          <strong>PostgreSQL (AWS RDS):</strong> Cloud-hosted relational
          database that stores event, location, and resource data persistently
          and supports complex queries efficiently.
        </li>
        <li>
          <strong>Docker:</strong> Containerization tool used to package the
          backend environment, ensuring consistent deployment across development
          and production servers.
        </li>
        <li>
          <strong>EC2:</strong> Deployment and hosting services for the backend
          application, providing scalability and continuous uptime.
        </li>
        <li>
          <strong>Nginx:</strong> Reverse proxy server used to route traffic
          between frontend and backend containers and handle static file
          serving.
        </li>
      </ul>

      <h4>Models & Attributes</h4>
      <ul>
        <li>
          <strong>Location:</strong> Name, Safety score, On-campus indicator, Crime rate, Common area risks
        </li>
        <li>
          <strong>Event:</strong> Severity level, Status, Occurrence date/time, Reported date/time, Crime type
        </li>
        <li>
          <strong>Resource:</strong> Title, Topic, Source, Description, Published date
        </li>
      </ul>

      <h4>Integrating Disparate Data</h4>
      <ul>
        <li>
          Integrating disparate data often uncovers connections that aren’t
          visible when datasets are analyzed separately. For example, linking
          resources, events, and locations can reveal patterns of activity or
          risk hotspots that inform better decision-making. This approach
          transforms raw information into actionable insights, highlighting
          relationships and trends that might otherwise go unnoticed.
        </li>
      </ul>
      <h4>Connections Between Models</h4>
      <ul>
        <li>Locations suggest news resources based on the most common risks</li>
        <li>
          Events occur at specific locations and link to relevant news resources about the same incident type
        </li>
        <li>
          Resources are linked to events and locations to view ongoing or recent similar events in the news
        </li>
      </ul>

      <h4>Media Types per Model</h4>
      <ul>
        <li>
          Location: Interactive map, Heat map
        </li>
        <li>
          Event: Weather display of event, Satellite view of event
        </li>
        <li>Resource: Article snapshot, QR code, images</li>
      </ul>

      <h4>Data Sources</h4>
      <ul>
        <li>
          Austin City Data
          <ul>
            <li>
              <a
                href="https://data.austintexas.gov/"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://data.austintexas.gov/
              </a>
            </li>
            <li>
              Public dataset of incidents, traffic, and safety data in Austin.
            </li>
            <li>
              Plan for Phase II:
              <ul>
                <li>
                  Use the Socrata Open Data API (SoQL queries) to pull JSON data
                  on incidents and traffic.
                </li>
                <li>
                  Filter by date and location to limit results to recent,
                  relevant events.
                </li>
                <li>
                  Store in our database with attributes mapped to the{" "}
                  <strong>Events</strong> and <strong>Locations</strong> models.
                </li>
              </ul>
            </li>
          </ul>
        </li>

        <li>
          SpotCrime API
          <ul>
            <li>
              <a
                href="https://spotcrime.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://spotcrime.com/
              </a>
            </li>
            <li>
              Provides crime incident data such as thefts, assaults, and
              vandalism.
            </li>
            <li>
              Plan for Phase II:
              <ul>
                <li>
                  Call the SpotCrime REST endpoint with bounding box (lat/long)
                  parameters to get JSON crime data.
                </li>
                <li>
                  Extract fields like type of crime, timestamp, and location
                  coordinates.
                </li>
                <li>
                  Normalize this data and merge with Austin City Data to avoid
                  duplicates.
                </li>
              </ul>
            </li>
          </ul>
        </li>

        <li>
          Google Maps API
          <ul>
            <li>
              <a
                href="https://developers.google.com/maps/documentation/javascript/trafficlayer"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://developers.google.com/maps/documentation/javascript/trafficlayer
              </a>
            </li>
            <li>
              Used for displaying maps, traffic layers, and converting between
              addresses and coordinates.
            </li>
            <li>
              Plan for Phase II:
              <ul>
                <li>Use the Geocoding API to map addresses to coordinates.</li>
                <li>
                  Use the Traffic Layer and Maps JavaScript API to visualize
                  event locations on an interactive map.
                </li>
                <li>
                  Only store metadata (coordinates, traffic conditions), not
                  full map tiles.
                </li>
              </ul>
            </li>
          </ul>
        </li>

        <li>
          National Weather Service API
          <ul>
            <li>
              <a
                href="https://www.weather.gov"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://www.weather.gov
              </a>
            </li>
            <li>Provides real-time alerts for weather-related hazards.</li>
            <li>
              Plan for Phase II:
              <ul>
                <li>Query the Alerts endpoint for Texas regions.</li>
                <li>
                  Parse JSON alert data (hazard type, severity, start/end times,
                  affected counties).
                </li>
                <li>
                  Link weather events to locations and connect to relevant
                  resources (e.g. hurricane preparedness).
                </li>
              </ul>
            </li>
          </ul>
        </li>

        <li>
          FEMA Preparedness Guides
          <ul>
            <li>
              <a
                href="https://www.ready.gov"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://www.ready.gov
              </a>
            </li>
            <li>Curated safety and emergency preparedness resources.</li>
            <li>
              Plan for Phase II:
              <ul>
                <li>
                  Curate content by scraping HTML and/or linking directly to
                  FEMA’s published guides.
                </li>
                <li>
                  Extract metadata (title, type, last updated) for the{" "}
                  <strong>Resources</strong> model.
                </li>
                <li>
                  Store URLs or PDFs instead of raw scraping to preserve
                  accuracy and accessibility.
                </li>
              </ul>
            </li>
          </ul>
        </li>
      </ul>

      <h4>Key Questions BevoGuard Answers</h4>
      <ul>
        <li>How safe is this neighbourhood compared to others?</li>
        <li>What safety-related incidents have recently occurred near me in Austin?</li>
        <li>
          What news coverage exists about ongoing incidents or risks in my area?
        </li>
      </ul>

      <h3>Team Members</h3>
      <Row>
        {members.map((m, i) => (
          <Col md={3} key={i} className="mb-4">
            <Card>
              <Card.Img variant="top" src={m.photo} className="member-photo" />
              <Card.Body>
                <Card.Title>{m.name}</Card.Title>
                <Card.Text>{m.bio}</Card.Text>
                <p>Commits: {memberStats[m.name]?.commits ?? 0}</p>
                <p>Issues: {memberStats[m.name]?.issues ?? 0}</p>
                <p>Tests: {memberStats[m.name]?.tests ?? 0}</p>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <h3>Project Statistics</h3>
      <Row>
        <Col md={4}>
          <Card className="p-4 shadow-sm">
            <h4>Total Commits</h4>
            <h2>{projectStats.totalCommits}</h2>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="p-4 shadow-sm">
            <h4>Total Issues</h4>
            <h2>{projectStats.totalIssues}</h2>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="p-4 shadow-sm">
            <h4>Total Merge Requests</h4>
            <h2>{projectStats.totalMRs}</h2>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default About;
