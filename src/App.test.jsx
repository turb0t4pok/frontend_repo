import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import App from "./App.jsx";

vi.mock("./api/loaders.js", () => ({
  loadTrips: vi.fn(async () => ({
    items: [
      {
        id: 901,
        from: "Мінск",
        to: "Віцебск",
        busNumber: "AK 1111-1",
        busModel: "Mercedes-Benz Sprinter",
        departure: new Date(Date.now() + 86400000).toISOString(),
        arrival: new Date(Date.now() + 90000000).toISOString(),
        status: "scheduled",
        price: 31
      }
    ],
    offline: false
  })),
  loadTripCatalog: vi.fn(async () => ({ items: [], offline: false })),
  loadSeats: vi.fn(async () => ({ items: [], offline: false })),
  loadTickets: vi.fn(async () => ({ items: [], offline: false })),
  findTrip: vi.fn(() => null),
  ticketsWithTrips: vi.fn(() => [])
}));

describe("KVITOK App", () => {
  beforeEach(() => {
    window.location.hash = "";
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  test("renders the landing page and swaps search cities", async () => {
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: /Автобусные билеты/i })).toBeInTheDocument();

    const from = screen.getByLabelText("Откуда");
    const to = screen.getByLabelText("Куда");
    expect(from.value).toBe("Мінск");
    expect(to.value).toBe("Віцебск");

    fireEvent.click(screen.getByRole("button", { name: /Поменять города местами/i }));
    expect(from.value).toBe("Віцебск");
    expect(to.value).toBe("Мінск");

    await waitFor(() => expect(screen.getAllByText(/Мінск/).length).toBeGreaterThan(0));
  });

  test("navigates to results when the search form is submitted", async () => {
    render(<App />);
    fireEvent.submit(screen.getByTestId("search-form"));

    await waitFor(() => {
      expect(window.location.hash).toContain("#/trips");
    });
    await waitFor(() => {
      expect(screen.getByRole("heading", { level: 1, name: /Мінск — Віцебск/i })).toBeInTheDocument();
    });
  });
});
