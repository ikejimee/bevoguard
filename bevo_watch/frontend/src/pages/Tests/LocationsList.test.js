import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import LocationsList from "../Locations/LocationsList";
import "@testing-library/jest-dom";

describe("LocationsList", () => {
  test("renders the main Locations header", async () => {
    render(<LocationsList />);
    await waitFor(() => {
      const header = screen.getByRole("heading", { name: /locations/i });
      expect(header).toBeInTheDocument();
    });
  });

  test("renders Total Locations count", async () => {
    render(<LocationsList />);
    await waitFor(() => {
      const countLabel = screen.getByText(/Total Locations:/i);
      expect(countLabel).toBeInTheDocument();
    });
  });

  test("renders filter inputs", async () => {
    render(<LocationsList />);
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Filter by City/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Filter by Type/i)).toBeInTheDocument();
    });
  });

  test("renders pagination controls", async () => {
    render(<LocationsList />);
    await waitFor(() => {
      expect(screen.getByText(/Previous/i)).toBeInTheDocument();
      expect(screen.getByText(/Next/i)).toBeInTheDocument();
    });
  });
});
