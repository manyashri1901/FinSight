"use client";

import { useState } from "react";
import { useTransactions } from "@/hooks/use-transactions";
import { formatCurrency } from "@/lib/currency";
import Modal from "@/components/shared/modal";
import TransactionForm from "@/components/dashboard/transaction-form";
import type { Transaction, TransactionCreatePayload } from "@/types/transaction";

export default function RecentTransactions() {
  const {
    transactions,
    isLoading,
    error,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactions();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [rowError, setRowError] = useState("");

  const sorted = [...transactions].sort((a, b) =>
    b.transaction_date.localeCompare(a.transaction_date)
  );

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (txn: Transaction) => {
    setEditing(txn);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: TransactionCreatePayload) => {
    if (editing) {
      await updateTransaction(editing.id, payload);
    } else {
      await addTransaction(payload);
    }
    closeModal();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this transaction?")) return;

    setRowError("");
    setDeletingId(id);
    try {
      await deleteTransaction(id);
    } catch (err) {
      setRowError(
        err instanceof Error ? err.message : "Failed to delete transaction."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-emerald-500/10">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-100">
          Transactions
        </h2>

        <button
          onClick={openCreate}
          className="rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-medium text-[#04120c] shadow-lg shadow-emerald-500/30 transition-all hover:bg-emerald-600 hover:shadow-emerald-500/40"
        >
          + Add Transaction
        </button>
      </div>

      {isLoading && (
        <p className="text-sm text-slate-400">Loading transactions...</p>
      )}

      {!isLoading && error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      {rowError && (
        <p className="mb-3 text-sm text-red-400">{rowError}</p>
      )}

      {!isLoading && !error && sorted.length === 0 && (
        <p className="text-sm text-slate-400">No transactions yet.</p>
      )}

      {!isLoading && !error && sorted.length > 0 && (
        <div className="max-h-96 space-y-4 overflow-y-auto pr-1">
          {sorted.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between border-b border-white/10 pb-3 last:border-b-0"
            >
              <div>
                <p className="font-medium text-slate-200">
                  {item.title}
                </p>

                <p className="text-sm text-slate-400">
                  {item.category} · {item.transaction_date}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p
                    className={
                      item.type === "income"
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  >
                    {item.type === "income" ? "INCOME" : "EXPENSE"}
                  </p>

                  <p className="text-slate-100">{formatCurrency(Number(item.amount))}</p>
                </div>

                <div className="flex flex-col items-end gap-1 text-sm">
                  <button
                    onClick={() => openEdit(item)}
                    className="text-emerald-400 hover:text-emerald-300 hover:underline"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    disabled={deletingId === item.id}
                    className="text-red-400 hover:text-red-300 hover:underline disabled:opacity-50"
                  >
                    {deletingId === item.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={closeModal}>
        <TransactionForm
          initial={editing}
          onSubmit={handleSubmit}
          onCancel={closeModal}
        />
      </Modal>
    </div>
  );
}
