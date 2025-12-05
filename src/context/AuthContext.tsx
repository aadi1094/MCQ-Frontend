import React, { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { login as loginRequest, register as registerRequest } from '../services/auth.service';
import { setAuthToken } from '../services/http';
import type { AuthResponse, User } from '../types/auth';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const applyAuthResponse = useCallback((response: AuthResponse) => {
    setUser(response.user);
    setToken(response.token);
    setAuthToken(response.token);
    // TODO: Persist token/user in AsyncStorage for automatic login on app restart.
  }, []);

  const handleAuthError = useCallback((error: unknown, fallback: string) => {
    const message = error instanceof Error ? error.message : fallback;
    throw new Error(message);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      setLoading(true);
      try {
        const response = await loginRequest(email, password);
        applyAuthResponse(response);
      } catch (error) {
        handleAuthError(error, 'Unable to login');
      } finally {
        setLoading(false);
      }
    },
    [applyAuthResponse, handleAuthError],
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      setLoading(true);
      try {
        const response = await registerRequest(fullName, email, password);
        applyAuthResponse(response);
      } catch (error) {
        handleAuthError(error, 'Unable to register');
      } finally {
        setLoading(false);
      }
    },
    [applyAuthResponse, handleAuthError],
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setAuthToken(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      login,
      register,
      logout,
    }),
    [loading, login, logout, register, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
