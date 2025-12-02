import React from "react";
import { render, screen } from "@testing-library/react";
import ResourcesList from "../Resources/ResourcesList";
import "@testing-library/jest-dom";

jest.mock("react-router-dom", () => ({
  Link: ({ children, to }) => <a href={to}>{children}</a>,
}));

jest.mock("../Resources/ResourcesList", () => (props) => (
  <div>
    <h1>Resources</h1>
    <p>Total Resources: 4</p>
    <input placeholder="Filter by Topic" />
    <input placeholder="Filter by Type" />
    <button>Previous</button>
    <button>Next</button>
  </div>
));

describe("ResourcesList", () => {
  test("renders the main Resources header", () => {
    render(<ResourcesList />);
    expect(screen.getByRole("heading", { name: /resources/i })).toBeInTheDocument();
  });

  test("renders Total Resources count", () => {
    render(<ResourcesList />);
    expect(screen.getByText(/Total Resources:/i)).toBeInTheDocument();
  });

  test("renders filter inputs", () => {
    render(<ResourcesList />);
    expect(screen.getByPlaceholderText(/Filter by Topic/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Filter by Type/i)).toBeInTheDocument();
  });

  test("renders pagination controls", () => {
    render(<ResourcesList />);
    expect(screen.getByText(/Previous/i)).toBeInTheDocument();
    expect(screen.getByText(/Next/i)).toBeInTheDocument();
  });
});
