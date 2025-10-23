import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import EventsList from "../Events/EventsList";
import "@testing-library/jest-dom";

describe("EventsList", () => {
  test("renders the main Events header", async () => {
    render(<EventsList />);
    await waitFor(() => {
      const header = screen.getByRole("heading", { name: /events/i });
      expect(header).toBeInTheDocument();
    });
  });

  test("renders Total Events count", async () => {
    render(<EventsList />);
    await waitFor(() => {
      const countLabel = screen.getByText(/Total Events:/i);
      expect(countLabel).toBeInTheDocument();
    });
  });

  test("renders filter inputs", async () => {
    render(<EventsList />);
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Filter by Type/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Filter by Status/i)).toBeInTheDocument();
    });
  });

  test("renders pagination controls", async () => {
    render(<EventsList />);
    await waitFor(() => {
      expect(screen.getByText(/Previous/i)).toBeInTheDocument();
      expect(screen.getByText(/Next/i)).toBeInTheDocument();
    });
  });
});
