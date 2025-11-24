import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

type AuthUser = { name: string } | null;
type AuthContextValue = {
  isAuthenticated: boolean;
  user: AuthUser;
  login: (user: { name: string }, token?: string) => void;
  logout: () => void;
};

const AuthCtx = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const t = localStorage.getItem("auth_token");
      const u = localStorage.getItem("auth_user");
      if (t) setToken(t);
      if (u) setUser(JSON.parse(u));
    } finally {
      setReady(true);
    }
  }, []);

  const login = (u: { name: string }, t?: string) => {
    setUser(u);
    setToken(t || "dummy-token");
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", t || "dummy-token");
      localStorage.setItem("auth_user", JSON.stringify(u));
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
    }
  };

  const value = useMemo<AuthContextValue>(() => ({
    isAuthenticated: !!token,
    user,
    login,
    logout,
  }), [token, user]);

  if (!ready) return null;
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

