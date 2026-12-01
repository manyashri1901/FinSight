import { create } from "zustand";
import { authService } from "@/services/auth-service";
import {
  ApiError,
  TOKEN_KEY,
  clearToken,
  getToken,
  setToken,
  setUnauthorizedHandler,
} from "@/services/api";
import { useDashboardStore } from "@/store/dashboard-store";
import type { LoginPayload, SignupPayload, TokenResponse, User } from "@/types/user";

type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  hydrate: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  startDemo: () => Promise<void>;
  logout: () => void;
}

export const SESSION_ENDED_MESSAGE = "Your session has ended. Please log in again.";

/** Wipe all per-user data. Call whenever the signed-in user may change. */
function clearUserData() {
  useDashboardStore.getState().reset();
}

export const useAuthStore = create<AuthState>((set) => {
  async function startSession(request: () => Promise<TokenResponse>) {
    set({ status: "loading", error: null });
    try {
      const { access_token, user } = await request();
      clearUserData();
      setToken(access_token);
      set({ user, status: "authenticated", error: null });
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      // Field errors are shown by the form, next to the fields
      const onFields =
        err instanceof ApiError && Object.keys(err.fieldErrors).length > 0;
      set({ status: "unauthenticated", error: onFields ? null : message });
      throw err;
    }
  }

  return {
    user: null,
    status: "idle",
    error: null,

    hydrate: async () => {
      const token = getToken();
      if (!token) {
        clearUserData();
        set({ status: "unauthenticated", user: null });
        return;
      }

      set({ status: "loading" });
      try {
        const user = await authService.me();
        if (getToken() !== token) return;
        set({ user, status: "authenticated", error: null });
      } catch {
        // A 401 has already been handled by the unauthorized handler
        if (getToken() !== token) return;
        clearToken();
        clearUserData();
        set({ user: null, status: "unauthenticated" });
      }
    },

    login: (payload) => startSession(() => authService.login(payload)),

    signup: (payload) => startSession(() => authService.signup(payload)),

    startDemo: () => startSession(() => authService.demo()),

    logout: () => {
      clearToken();
      clearUserData();
      set({ user: null, status: "unauthenticated", error: null });
    },
  };
});

// The server rejected our token: it expired or was revoked
setUnauthorizedHandler(() => {
  clearToken();
  clearUserData();
  useAuthStore.setState({
    user: null,
    status: "unauthenticated",
    error: SESSION_ENDED_MESSAGE,
  });
});

// Another tab logged in or out: drop this tab's data and check again
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === TOKEN_KEY || event.key === null) {
      clearUserData();
      useAuthStore.setState({ user: null, status: "idle", error: null });
    }
  });
}
