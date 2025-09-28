import React from 'react';
import { Routes, Route } from 'react-router-dom';
import NavigationBar from './components/NavigationBar';
import Home from './pages/Home';
import Crime from './pages/Crime/Crime';
import CrimeInstance from "./pages/Crime/CrimeInstance";
import Alerts from './pages/Alerts/Alerts';
import AlertInstance from "./pages/Alerts/AlertInstance";
import Traffic from './pages/Traffic/Traffic';
import TrafficInstance from "./pages/Traffic/TrafficInstance";
import About from './pages/About';

function App() {
  return (
    <>
      <NavigationBar />
      <div className="container mt-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/crime" element={<Crime />} />
          <Route path="/crime/:id" element={<CrimeInstance />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/alerts/:id" element={<AlertInstance />} />
          <Route path="/traffic" element={<Traffic />} />
          <Route path="/traffic/:id" element={<TrafficInstance />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </div>
    </>
  );
}

export default App;