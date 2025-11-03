import React from "react";
import { Row, Col, Button, Card } from "react-bootstrap";
import { Link } from "react-router";
import "../styles/Home.css";

function Home() {
  return (
    <div className="home-background d-flex align-items-center">
      <div fluid className="text-center py-5">
        <div className="title">
          <h1 className="display-4 fw-bold mb-4">Welcome to BevoGuard</h1>
          <p className="lead mb-5">
            BevoGuard helps new Texas residents — from students to seniors —
            understand safety in their neighborhoods. Explore real-time events,
            safety resources, and local area insights all in one place.
          </p>
        </div>

        <Row className="g-4 justify-content-center">
          <Col xs={12} sm={6} md={4}>
            <Card className="h-100 shadow-sm border-0">
              <Card.Body>
                <Card.Title>Locations</Card.Title>
                <Card.Text>
                  View and compare neighborhood safety scores across the city.
                </Card.Text>
                <Link to="/locations">
                  <Button variant="primary" className="w-100">
                    Explore Locations
                  </Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>

          <Col xs={12} sm={6} md={4}>
            <Card className="h-100 shadow-sm border-0">
              <Card.Body>
                <Card.Title>Events</Card.Title>
                <Card.Text>
                  Stay updated with active incidents and event alerts in your area.
                </Card.Text>
                <Link to="/events">
                  <Button variant="warning" className="w-100">
                    View Events
                  </Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>

          <Col xs={12} sm={6} md={4}>
            <Card className="h-100 shadow-sm border-0">
              <Card.Body>
                <Card.Title>Resources</Card.Title>
                <Card.Text>
                  Access safety guides, checklists, and emergency contact info.
                </Card.Text>
                <Link to="/resources">
                  <Button variant="success" className="w-100">
                    Browse Resources
                  </Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default Home;
