import { create } from "zustand";
import { authService } from "@/services/auth-service";
import { ApiError, clearToken, getToken, setToken } from "@/services/api";
import type { LoginPayload, SignupPayload, User } from "@/types/user";

type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  hydrate: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "idle",
  error: null,

  hydrate: async () => {
    const token = getToken();
    if (!token) {
      set({ status: "unauthenticated", user: null });
      return;
    }

    set({ status: "loading" });
    try {
      const user = await authService.me();
      set({ user, status: "authenticated", error: null });
    } catch {
      clearToken();
      set({ user: null, status: "unauthenticated" });
    }
  },

  login: async (payload) => {
    set({ status: "loading", error: null });
    try {
      const { access_token, user } = await authService.login(payload);
      setToken(access_token);
      set({ user, status: "authenticated", error: null });
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      set({ status: "unauthenticated", error: message });
      throw err;
    }
  },

  signup: async (payload) => {
    set({ status: "loading", error: null });
    try {
      const { access_token, user } = await authService.signup(payload);
      setToken(access_token);
      set({ user, status: "authenticated", error: null });
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      set({ status: "unauthenticated", error: message });
      throw err;
    }
  },

  logout: () => {
    clearToken();
    set({ user: null, status: "unauthenticated", error: null });
  },
}));
