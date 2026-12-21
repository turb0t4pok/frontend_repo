const KEYS = {
  auth: "kvitok.auth",
  theme: "kvitok.theme",
  booking: "kvitok.booking",
  localTickets: "kvitok.localTickets",
  cache: (name) => `kvitok.cache.${name}`,
  lastSync: "kvitok.lastSync"
};

export function readJson(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    if (value === null || value === undefined) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable in private mode */
  }
}

export function readSession(key, fallback = null) {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeSession(key, value) {
  try {
    if (value === null || value === undefined) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function cacheSet(name, data) {
  const payload = { data, savedAt: new Date().toISOString() };
  writeJson(KEYS.cache(name), payload);
  writeJson(KEYS.lastSync, payload.savedAt);
  return payload;
}

export function cacheGet(name) {
  return readJson(KEYS.cache(name), null);
}

export function getAuth() {
  return readJson(KEYS.auth, null);
}

export function setAuth(value) {
  writeJson(KEYS.auth, value);
}

export function getBooking() {
  return readSession(KEYS.booking, null);
}

export function setBooking(value) {
  writeSession(KEYS.booking, value);
}

export function getTheme() {
  return window.localStorage.getItem(KEYS.theme);
}

export function setTheme(value) {
  try {
    window.localStorage.setItem(KEYS.theme, value);
  } catch {
    /* ignore */
  }
}

export { KEYS };
