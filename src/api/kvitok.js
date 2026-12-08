import { request } from "./client.js";

function normalizeTrip(raw) {
  const price = Number(raw.price);
  return {
    id: Number(raw.id),
    from: raw.origin_point ?? raw.from ?? raw.from_city ?? "",
    to: raw.destination_point ?? raw.to ?? raw.to_city ?? "",
    busNumber: raw.bus_number ?? raw.busNumber ?? "",
    busModel: raw.bus_model ?? raw.busModel ?? raw.bus ?? "Автобус",
    departure: raw.departure_time ?? raw.departure ?? "",
    arrival: raw.arrival_time ?? raw.arrival ?? "",
    status: raw.status ?? "scheduled",
    price: Number.isFinite(price) ? price : 0
  };
}

function normalizeSeat(raw) {
  return {
    id: Number(raw.id),
    number: Number(raw.seat_number ?? raw.number ?? raw.id),
    type: raw.seat_type ?? raw.type ?? "standard",
    available: raw.is_available ?? raw.available ?? raw.status === "free"
  };
}

function normalizeTicket(raw) {
  return {
    id: Number(raw.id),
    orderId: raw.order_id ?? raw.orderId ?? null,
    tripId: Number(raw.trip_id ?? raw.tripId),
    seatNumber: raw.seat_number ?? raw.seatNumber ?? null,
    qr: raw.qr_code ?? raw.qr ?? "",
    status: raw.status ?? "active"
  };
}

export async function getTrips({ from, to, maxPrice, signal } = {}) {
  const params = new URLSearchParams();
  if (from && from.trim()) params.set("from", from.trim());
  if (to && to.trim()) params.set("to", to.trim());
  if (maxPrice !== undefined && maxPrice !== null && String(maxPrice).trim() !== "") {
    params.set("maxPrice", String(maxPrice));
  }
  const query = params.toString();
  const data = await request(`/trips${query ? `?${query}` : ""}`, { signal });
  return (Array.isArray(data) ? data : data?.items ?? []).map(normalizeTrip);
}

export async function getSeats(tripId, { signal } = {}) {
  const data = await request(`/trips/${tripId}/seats`, { signal });
  return (Array.isArray(data) ? data : []).map(normalizeSeat);
}

export async function login(email, { signal } = {}) {
  return request("/login", { method: "POST", body: { email }, signal });
}

export async function register(payload, { signal } = {}) {
  return request("/registration", { method: "POST", body: payload, signal });
}

export async function getMe(token, { signal } = {}) {
  return request("/users/me", { token, signal });
}

export async function getTickets(token, { signal } = {}) {
  const data = await request("/tickets", { token, signal });
  return (Array.isArray(data) ? data : data ? [data] : []).map(normalizeTicket);
}

export async function createOrder({ userId, tripId, seatId }, token, { signal } = {}) {
  return request("/orders", {
    method: "POST",
    token,
    signal,
    body: { user_id: userId, trip_id: tripId, seat_id: seatId }
  });
}

export async function payOrder(orderId, method, token, { signal } = {}) {
  return request(`/orders/${orderId}/payment`, {
    method: "POST",
    token,
    signal,
    body: { method }
  });
}

export async function getRefundQuote(ticketId, token, { signal } = {}) {
  return request(`/tickets/${ticketId}/refund`, { token, signal });
}

export async function refundTicket(ticketId, token, { signal } = {}) {
  return request(`/tickets/${ticketId}/refund`, { method: "POST", token, signal });
}

export async function health({ signal } = {}) {
  return request("/health", { signal, timeout: 5000 });
}

export { normalizeTrip, normalizeSeat, normalizeTicket };
