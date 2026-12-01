import { create } from "zustand";
import { transactionService } from "@/services/transaction-service";
import { ApiError } from "@/services/api";
import type {
  Transaction,
  TransactionCreatePayload,
  TransactionUpdatePayload,
} from "@/types/transaction";

interface DashboardState {
  transactions: Transaction[];
  status: "idle" | "loading" | "loaded" | "error";
  error: string | null;
  fetchTransactions: () => Promise<void>;
  addTransaction: (payload: TransactionCreatePayload) => Promise<void>;
  updateTransaction: (id: number, payload: TransactionUpdatePayload) => Promise<void>;
  deleteTransaction: (id: number) => Promise<void>;
  /** Forget everything belonging to the current user. */
  reset: () => void;
}

const EMPTY = { transactions: [], status: "idle" as const, error: null };

function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
}

// Bumped on every reset. A request that started before the reset belongs to
// the previous session, so its result is thrown away.
let session = 0;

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

  addTransaction: async (payload) => {
    const startedIn = session;
    const created = await transactionService.create(payload);
    if (startedIn !== session) return;
    set({ transactions: [created, ...get().transactions] });
  },

  updateTransaction: async (id, payload) => {
    const startedIn = session;
    const updated = await transactionService.update(id, payload);
    if (startedIn !== session) return;
    set({
      transactions: get().transactions.map((t) => (t.id === id ? updated : t)),
    });
  },

  deleteTransaction: async (id) => {
    const startedIn = session;
    await transactionService.remove(id);
    if (startedIn !== session) return;
    set({ transactions: get().transactions.filter((t) => t.id !== id) });
  },

  reset: () => {
    session += 1;
    set(EMPTY);
  },
}));
