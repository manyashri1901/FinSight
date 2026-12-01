"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const status = useAuthStore((s) => s.status);
  const error = useAuthStore((s) => s.error);
  const login = useAuthStore((s) => s.login);
  const signup = useAuthStore((s) => s.signup);
  const startDemo = useAuthStore((s) => s.startDemo);
  const logout = useAuthStore((s) => s.logout);
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    if (status === "idle") {
      hydrate();
    }
  }, [status, hydrate]);

  return {
    user,
    status,
    error,
    isLoading: status === "idle" || status === "loading",
    isAuthenticated: status === "authenticated",
    login,
    signup,
    startDemo,
    logout,
  };
}
