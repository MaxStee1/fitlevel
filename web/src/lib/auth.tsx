'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api, ApiError } from './api';

export type User = { id: string; email: string; name: string | null };

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, inviteCode: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      for (let attempt = 0; attempt < 24; attempt++) {
        try {
          const u = await api<User>('/auth/me');
          if (!cancelled) setUser(u);
          break;
        } catch (err) {
          // Solo un 401 significa "sin sesión". Otros errores: el servidor puede estar despertando.
          const noSession = err instanceof ApiError && err.status === 401;
          if (noSession || attempt === 23) {
            if (!cancelled) setUser(null);
            break;
          }
          await new Promise((r) => setTimeout(r, 5000));
        }
      }
      if (!cancelled) setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);
  
  const login = useCallback(async (email: string, password: string) => {
    setUser(await api<User>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }));
  }, []);

  const register = useCallback(
    async (email: string, password: string, inviteCode: string, name?: string) => {
      setUser(
        await api<User>('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password, inviteCode, name }),
        }),
      );
    },
    [],
  );

  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}