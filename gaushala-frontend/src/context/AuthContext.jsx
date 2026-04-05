import { createContext, useContext, useMemo, useState, useEffect, useCallback } from 'react';
import { api, setToken, getToken } from '../api/client';

const AuthContext = createContext(null);

const STORAGE_USER = 'gaushala_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      setUser(null);
      localStorage.removeItem(STORAGE_USER);
    }
    setReady(true);
  }, []);

  const persistUser = useCallback((u) => {
    setUser(u);
    if (u) localStorage.setItem(STORAGE_USER, JSON.stringify(u));
    else localStorage.removeItem(STORAGE_USER);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const res = await api('/users/login', {
        method: 'POST',
        body: { email, password },
      });
      const { user: u, token } = res.data;
      setToken(token);
      persistUser(u);
      return u;
    },
    [persistUser]
  );

  const register = useCallback(
    async (name, email, password) => {
      const res = await api('/users/register', {
        method: 'POST',
        body: { name, email, password },
      });
      const { user: u, token } = res.data;
      setToken(token);
      persistUser(u);
      return u;
    },
    [persistUser]
  );

  const logout = useCallback(() => {
    setToken(null);
    persistUser(null);
  }, [persistUser]);

  const value = useMemo(
    () => ({
      user,
      ready,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [user, ready, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
