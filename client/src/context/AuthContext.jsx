import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearSession, getCachedUser, getToken, setSession } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getCachedUser());
  const [token, setToken] = useState(() => getToken());
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const res = await api('/auth/me', { auth: true });
        if (!cancelled) {
          setUser(res.data.user);
          setToken(getToken());
          setSession(getToken(), res.data.user);
        }
      } catch {
        if (!cancelled) {
          clearSession();
          setUser(null);
          setToken(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  async function login(email, password) {
    const res = await api('/auth/login', { method: 'POST', body: { email, password } });
    setSession(res.data.token, res.data.user);
    setUser(res.data.user);
    setToken(res.data.token);
    return res.data.user;
  }

  async function register(payload) {
    const res = await api('/auth/register', { method: 'POST', body: payload });
    setSession(res.data.token, res.data.user);
    setUser(res.data.user);
    setToken(res.data.token);
    return res.data.user;
  }

  function logout() {
    clearSession();
    setUser(null);
    setToken(null);
  }

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout, isAuthenticated: Boolean(token && user) }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider.');
  return ctx;
}
