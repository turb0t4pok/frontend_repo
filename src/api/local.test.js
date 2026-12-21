import { beforeEach, describe, expect, test } from "vitest";
import {
  createLocalSession,
  createLocalTicket,
  getLocalTickets,
  isLocalTicket,
  isLocalToken,
  localRefundQuote,
  mergeLocalTickets,
  mergeLocalTrips,
  refundLocalTicket
} from "./local.js";

const trip = {
  id: 901,
  from: "Мінск",
  to: "Віцебск",
  busNumber: "AK 1111-1",
  busModel: "Mercedes-Benz Sprinter",
  departure: new Date(Date.now() + 48 * 3600000).toISOString(),
  arrival: new Date(Date.now() + 52 * 3600000).toISOString(),
  status: "scheduled",
  price: 31
};

describe("local demo payment fallback", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("creates and persists a local ticket", () => {
    const ticket = createLocalTicket({ trip, seat: { id: 1, number: 7 }, method: "card", user: { name: "Test" } });
    expect(isLocalTicket(ticket)).toBe(true);
    expect(ticket.seatNumber).toBe(7);
    expect(ticket.qr).toMatch(/^QR-DEMO-/);
    expect(getLocalTickets()).toHaveLength(1);

    const second = createLocalTicket({ trip, seat: { id: 2, number: 8 } });
    expect(second.id).toBeGreaterThan(ticket.id);
    expect(getLocalTickets()).toHaveLength(2);
  });

  test("merges local tickets and trips without duplicates", () => {
    const ticket = createLocalTicket({ trip, seat: { id: 1, number: 7 } });
    expect(mergeLocalTickets([{ id: 1, status: "active" }])).toHaveLength(2);
    expect(mergeLocalTrips([trip])).toHaveLength(1);
    expect(mergeLocalTrips([])).toHaveLength(1);
    expect(mergeLocalTickets([])[0].id).toBe(ticket.id);
  });

  test("calculates and applies a local refund", () => {
    const ticket = createLocalTicket({ trip, seat: { id: 1, number: 7 } });
    const quote = localRefundQuote(ticket);
    expect(quote.refund_percent).toBe(100);
    expect(quote.refund_amount).toBe("31.00");

    const refunded = refundLocalTicket(ticket.id);
    expect(refunded.status).toBe("refunded");
    expect(() => localRefundQuote(refunded)).toThrow();
  });

  test("builds an offline local session", () => {
    const session = createLocalSession({ email: "test.user@example.com", name: "Test User", phone: "+375291112233" });
    expect(isLocalToken(session.access_token)).toBe(true);
    expect(session.user.email).toBe("test.user@example.com");
    expect(session.user.name).toBe("Test User");
  });
});
