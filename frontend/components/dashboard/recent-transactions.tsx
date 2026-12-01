"use client";

import { useState } from "react";
import { useTransactions } from "@/hooks/use-transactions";
import { formatSignedCurrency } from "@/lib/currency";
import { formatDay } from "@/lib/dates";
import Alert from "@/components/shared/alert";
import Modal from "@/components/shared/modal";
import TransactionForm from "@/components/dashboard/transaction-form";
import type { Transaction, TransactionCreatePayload } from "@/types/transaction";

export default function RecentTransactions({ readOnly = false }: { readOnly?: boolean }) {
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
    <div className="card">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">Transactions</h2>

        {!readOnly && (
          <button onClick={openCreate} className="btn btn-primary">
            Add transaction
          </button>
        )}
      </div>

      <div className="mt-4">
        {isLoading && (
          <p className="text-sm text-muted-foreground">Loading transactions…</p>
        )}

        {!isLoading && error && <Alert>{error}</Alert>}

        {rowError && <Alert>{rowError}</Alert>}

        {!isLoading && !error && sorted.length === 0 && (
          <p className="text-sm text-muted-foreground">No transactions yet.</p>
        )}

        {!isLoading && !error && sorted.length > 0 && (
          <ul className="max-h-96 overflow-y-auto pr-2">
            {sorted.map((item) => {
              const isIncome = item.type === "income";
              return (
                <li
                  key={item.id}
                  // "relative" keeps the sr-only label inside the scrolling list
                  className="relative flex items-center justify-between gap-3 border-b border-border py-3 last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.category} · {formatDay(item.transaction_date)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <p
                      className={`text-sm font-medium tabular-nums ${
                        isIncome ? "text-income" : "text-expense-text"
                      }`}
                    >
                      <span className="sr-only">{isIncome ? "Income " : "Expense "}</span>
                      {formatSignedCurrency(
                        isIncome ? Number(item.amount) : -Number(item.amount)
                      )}
                    </p>

                    {!readOnly && (
                      <div className="flex flex-col items-end gap-1 text-xs">
                        <button onClick={() => openEdit(item)} className="link">
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deletingId === item.id}
                          className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-50"
                        >
                          {deletingId === item.id ? "Deleting…" : "Delete"}
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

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
