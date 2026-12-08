import { useCallback, useEffect, useRef, useState } from "react";

export function useAsync(fn, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(enabled) });
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setState({ data: null, error: null, loading: false });
      return undefined;
    }
    const controller = new AbortController();
    let active = true;
    setState((current) => ({ ...current, loading: true, error: null }));
    Promise.resolve()
      .then(() => fnRef.current({ signal: controller.signal }))
      .then((data) => {
        if (active) setState({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (!active || error?.name === "AbortError" || controller.signal.aborted) return;
        setState({ data: null, error, loading: false });
      });
    return () => {
      active = false;
      controller.abort();
    };
    // deps are controlled by the caller on purpose
  }, [...deps, enabled, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const setData = useCallback((update) => {
    setState((current) => ({
      ...current,
      data: typeof update === "function" ? update(current.data) : update
    }));
  }, []);

  return { ...state, reload, setData };
}
