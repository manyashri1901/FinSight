"use client";

import { useState } from "react";
import Alert from "@/components/shared/alert";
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
      <h2 className="pr-10 text-base font-semibold">
        {initial ? "Edit transaction" : "Add transaction"}
      </h2>

      {error && <Alert>{error}</Alert>}

      <label className="field-label">
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="field"
        />
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="field-label">
          Amount (₹)
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="field"
          />
        </label>

        <label className="field-label">
          Type
          <select
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
            className="field"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="field-label">
          Category
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className="field"
          />
        </label>

        <label className="field-label">
          Date
          <input
            type="date"
            value={transactionDate}
            onChange={(e) => setTransactionDate(e.target.value)}
            required
            className="field"
          />
        </label>
      </div>

      <label className="field-label">
        Description (optional)
        <textarea
          value={description ?? ""}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="field"
        />
      </label>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          Cancel
        </button>

        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? "Saving…" : initial ? "Save changes" : "Add transaction"}
        </button>
      </div>
    </form>
  );
}
