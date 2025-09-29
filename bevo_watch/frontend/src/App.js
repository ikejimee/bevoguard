import React from 'react';
import { Routes, Route } from 'react-router-dom';
import NavigationBar from './components/NavigationBar';
import Home from './pages/Home';
// Location pages
import LocationsList from "./pages/Locations/LocationsList";
import LocationDetail from "./pages/Locations/LocationDetail";

// Event pages
import EventsList from "./pages/Events/EventsList";
import EventDetail from "./pages/Events/EventDetail";

// Resource pages
import ResourcesList from "./pages/Resources/ResourcesList";
import ResourceDetail from "./pages/Resources/ResourceDetail";
import About from "./pages/About";


function App() {
  return (
    <>
      <NavigationBar />
      <div className="container mt-4">
        <Routes>
          {/* Home */}
          <Route path="/" element={<Home />} />

          {/* Locations */}
          <Route path="/locations" element={<LocationsList />} />
          <Route path="/locations/:id" element={<LocationDetail />} />

          {/* Events */}
          <Route path="/events" element={<EventsList />} />
          <Route path="/events/:id" element={<EventDetail />} />

          {/* Resources */}
          <Route path="/resources" element={<ResourcesList />} />
          <Route path="/resources/:id" element={<ResourceDetail />} />

          {/* About */}
          <Route path="/about" element={<About />} />
        </Routes>
      </div>
    </>
  );
}

export default App;