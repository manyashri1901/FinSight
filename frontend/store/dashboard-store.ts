import { create } from "zustand";
import { transactionService } from "@/services/transaction-service";
import { analyticsService } from "@/services/analytics-service";
import { ApiError } from "@/services/api";
import type { CategoryTotal, MonthlySummary } from "@/types/analytics";
import type {
  Transaction,
  TransactionCreatePayload,
  TransactionUpdatePayload,
} from "@/types/transaction";

type Status = "idle" | "loading" | "loaded" | "error";

interface DashboardState {
  transactions: Transaction[];
  status: Status;
  error: string | null;

  /** Server-side totals. Reloaded whenever a transaction changes. */
  monthly: MonthlySummary[];
  categories: CategoryTotal[];
  analyticsStatus: Status;
  analyticsError: string | null;

  fetchTransactions: () => Promise<void>;
  fetchAnalytics: () => Promise<void>;
  addTransaction: (payload: TransactionCreatePayload) => Promise<void>;
  updateTransaction: (id: number, payload: TransactionUpdatePayload) => Promise<void>;
  deleteTransaction: (id: number) => Promise<void>;
  /** Forget everything belonging to the current user. */
  reset: () => void;
}

const EMPTY = {
  transactions: [],
  status: "idle" as const,
  error: null,
  monthly: [],
  categories: [],
  analyticsStatus: "idle" as const,
  analyticsError: null,
};

function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : "Could not reach the server. Please try again.";
}

// Bumped on every reset. A request that started before the reset belongs to
// the previous session, so its result is thrown away.
let session = 0;

// Only the newest analytics request may write its result, so a slow, older
// response can't overwrite fresher totals.
let latestAnalyticsRequest = 0;

export const useDashboardStore = create<DashboardState>((set, get) => ({
  ...EMPTY,

  fetchTransactions: async () => {
    const startedIn = session;
    set({ status: "loading", error: null });
    try {
      const transactions = await transactionService.list();
      if (startedIn !== session) return;
      set({ transactions, status: "loaded" });
    } catch (err) {
      if (startedIn !== session) return;
      set({ status: "error", error: errorMessage(err) });
    }
  },

  fetchAnalytics: async () => {
    const startedIn = session;
    const requestId = ++latestAnalyticsRequest;
    const isStale = () => startedIn !== session || requestId !== latestAnalyticsRequest;

    // When refreshing, keep the current charts on screen instead of a spinner
    if (get().analyticsStatus !== "loaded") {
      set({ analyticsStatus: "loading", analyticsError: null });
    }
    try {
      const [monthly, categories] = await Promise.all([
        analyticsService.monthlySummary(),
        analyticsService.categoryBreakdown(),
      ]);
      if (isStale()) return;
      set({ monthly, categories, analyticsStatus: "loaded", analyticsError: null });
    } catch (err) {
      if (isStale()) return;
      set({ analyticsStatus: "error", analyticsError: errorMessage(err) });
    }
  },

  addTransaction: async (payload) => {
    const startedIn = session;
    const created = await transactionService.create(payload);
    if (startedIn !== session) return;
    set({ transactions: [created, ...get().transactions] });
    void get().fetchAnalytics();
  },

  updateTransaction: async (id, payload) => {
    const startedIn = session;
    const updated = await transactionService.update(id, payload);
    if (startedIn !== session) return;
    set({
      transactions: get().transactions.map((t) => (t.id === id ? updated : t)),
    });
    void get().fetchAnalytics();
  },

  deleteTransaction: async (id) => {
    const startedIn = session;
    await transactionService.remove(id);
    if (startedIn !== session) return;
    set({ transactions: get().transactions.filter((t) => t.id !== id) });
    void get().fetchAnalytics();
  },

  reset: () => {
    session += 1;
    set(EMPTY);
  },
}));
