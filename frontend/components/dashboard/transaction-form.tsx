"use client";

import { useState } from "react";
import Alert from "@/components/shared/alert";
import FieldError from "@/components/shared/field-error";
import { CATEGORIES } from "@/constants/categories";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { AMOUNT_INPUT_LIMITS, amountError } from "@/lib/amount";
import { toLocalDateString } from "@/lib/dates";
import { splitFormError, type FieldErrors } from "@/lib/validation-errors";
import type { Transaction, TransactionCreatePayload, TransactionType } from "@/types/transaction";

interface TransactionFormProps {
  initial?: Transaction | null;
  onSubmit: (payload: TransactionCreatePayload) => Promise<void>;
  onCancel: () => void;
}

const FIELDS = ["title", "amount", "type", "category", "transaction_date", "description"];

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
  const fields = useFieldErrors();

  // A transaction saved before the list was fixed may have another category.
  // Keep it selectable, so editing doesn't silently change it.
  const legacyCategory =
    initial && initial.type === type && !CATEGORIES[type].includes(initial.category)
      ? initial.category
      : null;

  const changeType = (next: TransactionType) => {
    setType(next);
    fields.clear("type");
    fields.clear("category");
    // The two types have different categories
    setCategory(
      initial?.type === next ? initial.category
        : CATEGORIES[next].includes(category) ? category
        : ""
    );
  };

  /** Problems that can be caught before sending anything. */
  const checkFields = (): FieldErrors => {
    const problems: FieldErrors = {};

    if (title.trim().length < 2) problems.title = "Title must be at least 2 characters.";

    const invalidAmount = amountError(amount);
    if (invalidAmount) problems.amount = invalidAmount;

    if (!category) problems.category = "Choose a category.";
    if (!transactionDate) problems.transaction_date = "Choose a date.";

    return problems;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const problems = checkFields();
    fields.setErrors(problems);
    if (Object.keys(problems).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        amount: Number(amount),
        category,
        type,
        transaction_date: transactionDate,
        description: description.trim() || null,
      });
    } catch (err) {
      const { fieldErrors, general } = splitFormError(err, FIELDS);
      fields.setErrors(fieldErrors);
      setError(general);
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

      {/* Messages sit outside the labels so they aren't part of a field's name */}
      <div>
        <label className="field-label">
          Title
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              fields.clear("title");
            }}
            required
            className="field"
            {...fields.inputProps("title")}
          />
        </label>
        <FieldError {...fields.messageProps("title")} />
      </div>

      <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
        <div>
          <label className="field-label">
            Amount (₹)
            <input
              type="number"
              inputMode="decimal"
              {...AMOUNT_INPUT_LIMITS}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                fields.clear("amount");
              }}
              required
              className="field"
              {...fields.inputProps("amount")}
            />
          </label>
          <FieldError {...fields.messageProps("amount")} />
        </div>

        <div>
          <label className="field-label">
            Type
            <select
              value={type}
              onChange={(e) => changeType(e.target.value as TransactionType)}
              className="field"
              {...fields.inputProps("type")}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </label>
          <FieldError {...fields.messageProps("type")} />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
        <div>
          <label className="field-label">
            Category
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                fields.clear("category");
              }}
              required
              className="field"
              {...fields.inputProps("category")}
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
          <FieldError {...fields.messageProps("category")} />
        </div>

        <div>
          <label className="field-label">
            Date
            <input
              type="date"
              value={transactionDate}
              onChange={(e) => {
                setTransactionDate(e.target.value);
                fields.clear("transaction_date");
              }}
              required
              className="field"
              {...fields.inputProps("transaction_date")}
            />
          </label>
          <FieldError {...fields.messageProps("transaction_date")} />
        </div>
      </div>

      <div>
        <label className="field-label">
          Description (optional)
          <textarea
            value={description ?? ""}
            onChange={(e) => {
              setDescription(e.target.value);
              fields.clear("description");
            }}
            rows={2}
            className="field"
            {...fields.inputProps("description")}
          />
        </label>
        <FieldError {...fields.messageProps("description")} />
      </div>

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
