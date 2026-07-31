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
}

function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  transactions: [],
  status: "idle",
  error: null,

  fetchTransactions: async () => {
    set({ status: "loading", error: null });
    try {
      const transactions = await transactionService.list();
      set({ transactions, status: "loaded" });
    } catch (err) {
      set({ status: "error", error: errorMessage(err) });
    }
  },

  addTransaction: async (payload) => {
    const created = await transactionService.create(payload);
    set({ transactions: [created, ...get().transactions] });
  },

  updateTransaction: async (id, payload) => {
    const updated = await transactionService.update(id, payload);
    set({
      transactions: get().transactions.map((t) => (t.id === id ? updated : t)),
    });
  },

  deleteTransaction: async (id) => {
    await transactionService.remove(id);
    set({ transactions: get().transactions.filter((t) => t.id !== id) });
  },
}));
