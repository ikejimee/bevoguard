import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import ResourcesList from "../Resources/ResourcesList";
import "@testing-library/jest-dom";

describe("ResourcesList", () => {
  test("renders the main Resources header", async () => {
    render(<ResourcesList />);
    await waitFor(() => {
      // look for heading instead of general text
      const header = screen.getByRole("heading", { name: /resources/i });
      expect(header).toBeInTheDocument();
    });
  });

  test("renders Total Resources count", async () => {
    render(<ResourcesList />);
    await waitFor(() => {
      const countLabel = screen.getByText(/Total Resources:/i);
      expect(countLabel).toBeInTheDocument();
    });
  });

  test("renders filter inputs", async () => {
    render(<ResourcesList />);
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Filter by Topic/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/Filter by Type/i)).toBeInTheDocument();
    });
  });

  test("renders pagination controls", async () => {
    render(<ResourcesList />);
    await waitFor(() => {
      expect(screen.getByText(/Previous/i)).toBeInTheDocument();
      expect(screen.getByText(/Next/i)).toBeInTheDocument();
    });
  });
});
