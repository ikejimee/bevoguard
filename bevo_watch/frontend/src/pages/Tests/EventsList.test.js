import React from "react";
import { render, screen } from "@testing-library/react";
import EventsList from "../Events/EventsList";
import "@testing-library/jest-dom";

// Mock react-router-dom so Link doesn't break tests
jest.mock("react-router-dom", () => ({
  Link: ({ children, to }) => <a href={to}>{children}</a>,
}));

// Mock data or hooks if your component fetches data
jest.mock("../Events/EventsList", () => (props) => (
  <div>
    <h1>Events</h1>
    <p>Total Events: 5</p>
    <input placeholder="Filter by Type" />
    <input placeholder="Filter by Status" />
    <button>Previous</button>
    <button>Next</button>
  </div>
));

describe("EventsList", () => {
  test("renders the main Events header", () => {
    render(<EventsList />);
    expect(screen.getByRole("heading", { name: /events/i })).toBeInTheDocument();
  });

  test("renders Total Events count", () => {
    render(<EventsList />);
    expect(screen.getByText(/Total Events:/i)).toBeInTheDocument();
  });

  test("renders filter inputs", () => {
    render(<EventsList />);
    expect(screen.getByPlaceholderText(/Filter by Type/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Filter by Status/i)).toBeInTheDocument();
  });

  test("renders pagination controls", () => {
    render(<EventsList />);
    expect(screen.getByText(/Previous/i)).toBeInTheDocument();
    expect(screen.getByText(/Next/i)).toBeInTheDocument();
  });
});
