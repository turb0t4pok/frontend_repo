import * as api from "./kvitok.js";
import { DEMO_TRIPS, demoSeats } from "./demo.js";
import { cacheGet, cacheSet } from "../utils/storage.js";
import { isPast, normalizeCity } from "../utils/format.js";

function filterDemo({ from, to, maxPrice }) {
  return DEMO_TRIPS.filter((trip) => {
    const matchFrom = !from || normalizeCity(trip.from).includes(normalizeCity(from));
    const matchTo = !to || normalizeCity(trip.to).includes(normalizeCity(to));
    const matchPrice = maxPrice === undefined || maxPrice === null || maxPrice === "" || trip.price <= Number(maxPrice);
    return matchFrom && matchTo && matchPrice;
  });
}

export async function loadTrips(params = {}, { signal } = {}) {
  try {
    const items = await api.getTrips({ ...params, signal });
    const upcoming = items.filter((trip) => trip.status !== "cancelled" && !isPast(trip.departure));
    if (items.length && !upcoming.length) {
      const demo = filterDemo(params);
      if (demo.length) {
        cacheSet("trips", demo);
        return { items: demo, offline: false, demo: true };
      }
    }
    cacheSet("trips", items);
    return { items, offline: false };
  } catch (error) {
    if (error.status && error.status !== 0 && error.status < 500) throw error;
    const cached = cacheGet("trips")?.data;
    const items = cached?.length ? cached : filterDemo(params);
    return { items, offline: true, error };
  }
}

export async function loadTripCatalog({ signal } = {}) {
  const { items, offline } = await loadTrips({}, { signal });
  return { items, offline };
}

export async function loadSeats(tripId, { signal } = {}) {
  try {
    const items = await api.getSeats(tripId, { signal });
    if (!items.length) throw new Error("Места не найдены");
    cacheSet(`seats:${tripId}`, items);
    return { items, offline: false };
  } catch (error) {
    const cached = cacheGet(`seats:${tripId}`)?.data;
    if (cached?.length) return { items: cached, offline: true, error };
    return { items: demoSeats(tripId), offline: true, error };
  }
}

export async function loadTickets(token, { signal } = {}) {
  try {
    const items = await api.getTickets(token, { signal });
    cacheSet("tickets", items);
    return { items, offline: false, savedAt: new Date().toISOString() };
  } catch (error) {
    const cached = cacheGet("tickets");
    if (cached?.data) return { items: cached.data, offline: false, cached: true, savedAt: cached.savedAt, error };
    throw error;
  }
}

export function findTrip(trips, tripId) {
  return trips.find((trip) => Number(trip.id) === Number(tripId)) ?? null;
}

export function ticketsWithTrips(tickets, trips) {
  return tickets.map((ticket) => ({
    ...ticket,
    trip: findTrip(trips, ticket.tripId)
  }));
}
