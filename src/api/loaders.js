import * as api from "./kvitok.js";
import { DEMO_TRIPS, demoSeats } from "./demo.js";
import { isLocalToken, mergeLocalTickets, mergeLocalTrips } from "./local.js";
import { cacheGet, cacheSet } from "../utils/storage.js";
import { isPast, normalizeCity } from "../utils/format.js";

function matchesParams(trip, { from, to, maxPrice }) {
  const matchFrom = !from || normalizeCity(trip.from).includes(normalizeCity(from));
  const matchTo = !to || normalizeCity(trip.to).includes(normalizeCity(to));
  const matchPrice = maxPrice === undefined || maxPrice === null || maxPrice === "" || trip.price <= Number(maxPrice);
  return matchFrom && matchTo && matchPrice;
}

function filterDemo(params) {
  return DEMO_TRIPS.filter((trip) => matchesParams(trip, params));
}

function mergeLocalForParams(items, params) {
  return mergeLocalTrips(items).filter((trip) => matchesParams(trip, params));
}

export async function loadTrips(params = {}, { signal } = {}) {
  try {
    const items = await api.getTrips({ ...params, signal });
    const upcoming = items.filter((trip) => trip.status !== "cancelled" && !isPast(trip.departure));
    if (items.length && !upcoming.length) {
      const demo = mergeLocalForParams(filterDemo(params), params);
      if (demo.length) {
        cacheSet("trips", demo);
        return { items: demo, offline: false, demo: true };
      }
    }
    const merged = mergeLocalForParams(items, params);
    cacheSet("trips", merged);
    return { items: merged, offline: false };
  } catch (error) {
    if (error.status && error.status !== 0 && error.status < 500) throw error;
    const cached = cacheGet("trips")?.data;
    const base = cached?.length ? cached : filterDemo(params);
    const items = mergeLocalForParams(base, params);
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
  if (isLocalToken(token)) {
    const items = mergeLocalTickets(cacheGet("tickets")?.data ?? []);
    cacheSet("tickets", items);
    return { items, offline: false, savedAt: new Date().toISOString() };
  }
  try {
    const items = mergeLocalTickets(await api.getTickets(token, { signal }));
    cacheSet("tickets", items);
    return { items, offline: false, savedAt: new Date().toISOString() };
  } catch (error) {
    const cached = cacheGet("tickets");
    const items = mergeLocalTickets(cached?.data ?? []);
    if (items.length) {
      if (!cached?.data) cacheSet("tickets", items);
      return { items, offline: false, cached: true, savedAt: cached?.savedAt ?? new Date().toISOString(), error };
    }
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
