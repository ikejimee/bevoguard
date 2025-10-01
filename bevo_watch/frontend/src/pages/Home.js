import React from "react";
import { Container } from "react-bootstrap";

function Home() {
  return (
    <Container className="mt-4">
      <h1>Welcome to BevoWatch</h1>
      <p>
        BevoWatch is a web application designed to help new Texas residents like
        students new to a city or elderly populations to track and understand
        safety issues in their neighborhoods. By combining official city
        incident data, alerts, and curated safety resources, BevoWatch provides
        a centralized, accessible platform. Users can stay informed about
        events, access safety guides, and explore locations with safety scores
        to make informed decisions.
      </p>
    </Container>
  );
}

export default Home;