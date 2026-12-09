"use client";

import type { Role, SessionUser } from "@e-master/api";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type SignUpRole = Exclude<Role, "ADMIN">;

export type AuthIntent = { next?: string; role?: SignUpRole };

type AuthContextValue = {
  viewer: SessionUser | null;
  intent: AuthIntent | null;
  openAuth: (intent?: AuthIntent) => void;
  closeAuth: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  viewer,
  children,
}: {
  viewer: SessionUser | null;
  children: ReactNode;
}) {
  const [intent, setIntent] = useState<AuthIntent | null>(null);
  const openAuth = useCallback((next: AuthIntent = {}) => setIntent(next), []);
  const closeAuth = useCallback(() => setIntent(null), []);

  const value = useMemo(
    () => ({ viewer, intent, openAuth, closeAuth }),
    [viewer, intent, openAuth, closeAuth],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
