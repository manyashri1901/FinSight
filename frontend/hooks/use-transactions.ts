"use client";

import { useEffect } from "react";
import { useDashboardStore } from "@/store/dashboard-store";

export function useTransactions() {
  const transactions = useDashboardStore((s) => s.transactions);
  const status = useDashboardStore((s) => s.status);
  const error = useDashboardStore((s) => s.error);
  const fetchTransactions = useDashboardStore((s) => s.fetchTransactions);
  const addTransaction = useDashboardStore((s) => s.addTransaction);
  const updateTransaction = useDashboardStore((s) => s.updateTransaction);
  const deleteTransaction = useDashboardStore((s) => s.deleteTransaction);

  useEffect(() => {
    if (status === "idle") {
      fetchTransactions();
    }
  }, [status, fetchTransactions]);

  return {
    transactions,
    isLoading: status === "idle" || status === "loading",
    error,
    refresh: fetchTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
