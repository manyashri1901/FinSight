"use client";

import { useState } from "react";
import type { Transaction, TransactionCreatePayload, TransactionType } from "@/types/transaction";

interface TransactionFormProps {
  initial?: Transaction | null;
  onSubmit: (payload: TransactionCreatePayload) => Promise<void>;
  onCancel: () => void;
}

export default function TransactionForm({ initial, onSubmit, onCancel }: TransactionFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [type, setType] = useState<TransactionType>(initial?.type ?? "expense");
  const [transactionDate, setTransactionDate] = useState(
    initial?.transaction_date ?? new Date().toISOString().slice(0, 10)
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (title.trim().length < 2) {
      setError("Title must be at least 2 characters.");
      return;
    }

    if (category.trim().length < 2) {
      setError("Category must be at least 2 characters.");
      return;
    }

    if (!transactionDate) {
      setError("Please choose a date.");
      return;
    }

    const numericAmount = Number(amount);
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setError("Amount must be a number greater than 0.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        amount: numericAmount,
        category: category.trim(),
        type,
        transaction_date: transactionDate,
        description: description.trim() || null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-100">
        {initial ? "Edit Transaction" : "Add Transaction"}
      </h2>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-sm text-red-400">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-300">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="mt-1 w-full rounded-lg border border-white/10 bg-white/6 p-2 text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-300">Amount</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-white/10 bg-white/6 p-2 text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
            className="mt-1 w-full rounded-lg border border-white/10 bg-white/6 p-2 text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          >
            <option value="expense" className="bg-[#0d0d12] text-slate-100">Expense</option>
            <option value="income" className="bg-[#0d0d12] text-slate-100">Income</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-300">Category</label>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-white/10 bg-white/6 p-2 text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300">Date</label>
          <input
            type="date"
            value={transactionDate}
            onChange={(e) => setTransactionDate(e.target.value)}
            required
            className="mt-1 w-full rounded-lg border border-white/10 bg-white/6 p-2 text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors scheme-dark"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300">Description (optional)</label>
        <textarea
          value={description ?? ""}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-lg border border-white/10 bg-white/6 p-2 text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition-colors hover:bg-white/5"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm text-[#04120c] shadow-lg shadow-emerald-500/30 transition-all hover:bg-emerald-600 hover:shadow-emerald-500/40 disabled:opacity-60 disabled:shadow-none"
        >
          {submitting ? "Saving..." : initial ? "Save Changes" : "Add Transaction"}
        </button>
      </div>
    </form>
  );
}
