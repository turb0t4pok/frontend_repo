import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as api from "../api/kvitok.js";
import { createLocalSession, isLocalToken, isNetworkError } from "../api/local.js";
import { getAuth, setAuth as persistAuth } from "../utils/storage.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => getAuth());
  const [checking, setChecking] = useState(Boolean(getAuth()?.token));

  useEffect(() => {
    let cancelled = false;
    const stored = getAuth();
    if (!stored?.token || isLocalToken(stored.token)) {
      setChecking(false);
      return () => { cancelled = true; };
    }
    api.getMe(stored.token)
      .then((user) => {
        if (cancelled) return;
        const next = { token: stored.token, user };
        persistAuth(next);
        setAuth(next);
      })
      .catch((error) => {
        if (cancelled) return;
        if (error.status === 401 || error.status === 404) {
          persistAuth(null);
          setAuth(null);
        }
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => { cancelled = true; };
  }, []);

  const signIn = useCallback(async (email) => {
    let response;
    try {
      response = await api.login(email);
    } catch (error) {
      if (!isNetworkError(error)) throw error;
      response = createLocalSession({ email });
    }
    const next = { token: response.access_token, user: response.user };
    persistAuth(next);
    setAuth(next);
    return next;
  }, []);

  const signUp = useCallback(async (payload) => {
    try {
      await api.register(payload);
      return await signIn(payload.email);
    } catch (error) {
      if (!isNetworkError(error)) throw error;
      const response = createLocalSession({
        email: payload.email,
        name: payload.name,
        phone: payload.phone
      });
      const next = { token: response.access_token, user: response.user };
      persistAuth(next);
      setAuth(next);
      return next;
    }
  }, [signIn]);

  const signOut = useCallback(() => {
    persistAuth(null);
    setAuth(null);
  }, []);

  const value = useMemo(() => ({
    token: auth?.token ?? null,
    user: auth?.user ?? null,
    checking,
    isAuthenticated: Boolean(auth?.token),
    signIn,
    signUp,
    signOut
  }), [auth, checking, signIn, signOut, signUp]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
