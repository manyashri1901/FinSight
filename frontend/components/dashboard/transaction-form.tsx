"use client";

import { useState } from "react";
import Alert from "@/components/shared/alert";
import { CATEGORIES } from "@/constants/categories";
import { toLocalDateString } from "@/lib/dates";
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
    initial?.transaction_date ?? toLocalDateString()
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // A transaction saved before the list was fixed may have another category.
  // Keep it selectable, so editing doesn't silently change it.
  const legacyCategory =
    initial && initial.type === type && !CATEGORIES[type].includes(initial.category)
      ? initial.category
      : null;

  const changeType = (next: TransactionType) => {
    setType(next);
    // The two types have different categories
    setCategory(
      initial?.type === next ? initial.category
        : CATEGORIES[next].includes(category) ? category
        : ""
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (title.trim().length < 2) {
      setError("Title must be at least 2 characters.");
      return;
    }

    if (!category) {
      setError("Please choose a category.");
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
        category,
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
            onChange={(e) => changeType(e.target.value as TransactionType)}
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
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className="field"
          >
            <option value="" disabled>
              Choose…
            </option>
            {CATEGORIES[type].map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
            {legacyCategory && (
              <option value={legacyCategory}>{legacyCategory}</option>
            )}
          </select>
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
