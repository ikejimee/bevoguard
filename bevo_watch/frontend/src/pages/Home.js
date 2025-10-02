import React from "react";
import { Container } from "react-bootstrap";
import "../styles/Home.css";

function Home() {
  return (
    <div className="home-background">
      <Container className="mt-4 text-container">
        <h1>Welcome to BevoGuard</h1>
        <p>
          BevoWatch is a web application designed to help new Texas residents
          like students new to a city or elderly populations to track and
          understand safety issues in their neighborhoods. By combining official
          city incident data, alerts, and curated safety resources, BevoWatch
          provides a centralized, accessible platform. Users can stay informed
          about events, access safety guides, and explore locations with safety
          scores to make informed decisions.
        </p>
      </Container>
    </div>
  );
}

export default Home;
