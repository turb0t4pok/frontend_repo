import { useCallback, useEffect, useState } from "react";

function parseHash() {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart = ""] = raw.split("?");
  return {
    path: pathPart || "/",
    params: new URLSearchParams(queryPart),
    raw
  };
}

export function navigate(to) {
  const target = to.startsWith("#") ? to : `#${to}`;
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    return;
  }
  window.location.hash = target;
}

export function buildUrl(path, params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") search.set(key, value);
  });
  const query = search.toString();
  return `${path}${query ? `?${query}` : ""}`;
}

export function useHashRoute() {
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}

export function useScrollTop(path) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" in document.documentElement.style ? "instant" : "auto" });
  }, [path]);
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — KVITOK` : "KVITOK — автобусные билеты онлайн";
  }, [title]);
}

export function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return online;
}

export function useReloadOnOnline(online, reload) {
  const [wasOnline, setWasOnline] = useState(online);
  useEffect(() => {
    if (online && !wasOnline) reload?.();
    setWasOnline(online);
    // intentionally reacts only to connectivity changes
  }, [online]);
}

export function useCallbackRef(callback) {
  const [ref] = useState(() => ({ current: callback }));
  ref.current = callback;
  return useCallback((...args) => ref.current?.(...args), [ref]);
}
