"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { LoginInput, PublicUser, RegisterInput } from "@wellnest/shared";
import { api } from "@/lib/api";

type AuthContextValue = {
  user: PublicUser | null;
  loading: boolean; // true until we know whether someone is logged in
  login: (input: LoginInput) => Promise<PublicUser>;
  register: (input: RegisterInput) => Promise<PublicUser>;
  logout: () => Promise<void>;
  updateUser: (user: PublicUser) => void; // after the profile is saved, so the navbar shows the new name and picture
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Keeps "who is logged in" in one place, so every page and the navbar agree.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Runs when the website loads (and after a refresh). The cookie tells the server who you are.
  useEffect(() => {
    api<{ user: PublicUser }>("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function send(path: string, body: LoginInput | RegisterInput) {
    const data = await api<{ user: PublicUser }>(path, { method: "POST", body });
    setUser(data.user);
    return data.user;
  }

  const value: AuthContextValue = {
    user,
    loading,
    login: (input) => send("/auth/login", input),
    register: (input) => send("/auth/register", input),
    updateUser: setUser,
    logout: async () => {
      await api("/auth/logout", { method: "POST" });
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
