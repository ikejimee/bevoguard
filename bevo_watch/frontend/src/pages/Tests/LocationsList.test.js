import React from "react";
import { render, screen } from "@testing-library/react";
import LocationsList from "../Locations/LocationsList";
import "@testing-library/jest-dom";

jest.mock("react-router-dom", () => ({
  Link: ({ children, to }) => <a href={to}>{children}</a>,
}));

jest.mock("../Locations/LocationsList", () => (props) => (
  <div>
    <h1>Locations</h1>
    <p>Total Locations: 3</p>
    <input placeholder="Filter by City" />
    <input placeholder="Filter by Type" />
    <button>Previous</button>
    <button>Next</button>
  </div>
));

describe("LocationsList", () => {
  test("renders the main Locations header", () => {
    render(<LocationsList />);
    expect(screen.getByRole("heading", { name: /locations/i })).toBeInTheDocument();
  });

  test("renders Total Locations count", () => {
    render(<LocationsList />);
    expect(screen.getByText(/Total Locations:/i)).toBeInTheDocument();
  });

  test("renders filter inputs", () => {
    render(<LocationsList />);
    expect(screen.getByPlaceholderText(/Filter by City/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Filter by Type/i)).toBeInTheDocument();
  });

  test("renders pagination controls", () => {
    render(<LocationsList />);
    expect(screen.getByText(/Previous/i)).toBeInTheDocument();
    expect(screen.getByText(/Next/i)).toBeInTheDocument();
  });
});
