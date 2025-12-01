import React from 'react';
import { Routes, Route } from 'react-router';
import NavigationBar from './components/NavigationBar';
import Home from './pages/Home';
// Location pages
import LocationsList from "./pages/Locations/LocationsList";
import LocationDetail from "./pages/Locations/LocationDetail";

// Event pages
import EventsList from "./pages/Events/EventsList";
import EventDetail from "./pages/Events/EventDetail";
import IncidentsDashboard from "./pages/Events/IncidentsDashboard";
// Resource pages
import ResourcesList from "./pages/Resources/ResourcesList";
import ResourceDetail from "./pages/Resources/ResourceDetail";
import About from "./pages/About";


function App() {
  return (
    <>
      <NavigationBar />
      <Routes>
        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Locations */}
        <Route
          path="/locations"
          element={
            <div className="container mt-4">
              <LocationsList />
            </div>
          }
        />
        <Route
          path="/locations/:id"
          element={
            <div className="container mt-4">
              <LocationDetail />
            </div>
          }
        />

        {/* Events */}
        <Route
          path="/events"
          element={
            <div className="container mt-4">
              <EventsList />
            </div>
          }
        />
        <Route
          path="/events/:id"
          element={
            <div className="container mt-4">
              <EventDetail />
            </div>
          }
        />

        {/* Resources */}
        <Route
          path="/resources"
          element={
            <div className="container mt-4">
              <ResourcesList />
            </div>
          }
        />
        <Route
          path="/resources/:id"
          element={
            <div className="container mt-4">
              <ResourceDetail />
            </div>
          }
        />

        {/* Incident Dashboard*/}
        <Route
          path="/dashboard"
          element={
            <div className="container mt-4">
              <IncidentsDashboard />
            </div>
          }
        />

        {/* About */}
        <Route
          path="/about"
          element={
            <div className="container mt-4">
              <About />
            </div>
          }
        />
      </Routes>
    </>
  );
}

export default App;