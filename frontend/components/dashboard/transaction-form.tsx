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
  /** Only when editing */
  onDelete?: () => Promise<void>;
}

const FIELDS = ["title", "amount", "type", "category", "transaction_date", "description"];

const TYPES: { value: TransactionType; label: string }[] = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
];

export default function TransactionForm({
  initial,
  onSubmit,
  onCancel,
  onDelete,
}: TransactionFormProps) {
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
  const [confirmingDelete, setConfirmingDelete] = useState(false);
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

  const showFailure = (err: unknown) => {
    const { fieldErrors, general } = splitFormError(err, FIELDS);
    fields.setErrors(fieldErrors);
    setError(general);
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
      showFailure(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setError("");
    setSubmitting(true);
    try {
      await onDelete();
    } catch (err) {
      setConfirmingDelete(false);
      showFailure(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="pr-12 text-lg font-semibold">
        {initial ? "Edit transaction" : "Add transaction"}
      </h2>

      {error && <Alert>{error}</Alert>}

      {/* Messages sit outside the labels so they aren't part of a field's name */}
      <div>
        <label className="field-label">
          Amount (₹)
          <span className="relative block">
            <span
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-2xl text-muted-foreground"
            >
              ₹
            </span>
            <input
              type="number"
              name="amount"
              inputMode="decimal"
              placeholder="0"
              {...AMOUNT_INPUT_LIMITS}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                fields.clear("amount");
              }}
              required
              data-autofocus={initial ? undefined : ""}
              className="field h-16 pl-9 text-3xl font-semibold tabular-nums"
              {...fields.inputProps("amount")}
            />
          </span>
        </label>
        <FieldError {...fields.messageProps("amount")} />
      </div>

      <fieldset>
        <legend className="field-label">Type</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {TYPES.map((option) => (
            <label key={option.value} className="block">
              <input
                type="radio"
                name="type"
                value={option.value}
                checked={type === option.value}
                onChange={() => changeType(option.value)}
                className="peer sr-only"
              />
              <span className="flex min-h-11 items-center justify-center rounded-md border border-input text-base font-medium peer-checked:border-primary peer-checked:bg-background peer-checked:text-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
                {option.label}
              </span>
            </label>
          ))}
        </div>
        <FieldError {...fields.messageProps("type")} />
      </fieldset>

      <div>
        <label className="field-label">
          Title
          <input
            name="title"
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

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 sm:gap-3">
        <div>
          <label className="field-label">
            Category
            <select
              name="category"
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
              name="transaction_date"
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
            name="description"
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

      {confirmingDelete ? (
        <div className="space-y-3 border-t border-border pt-4" role="group" aria-label="Confirm delete">
          <p className="text-base font-medium">Delete this transaction?</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              disabled={submitting}
              className="btn btn-secondary"
            >
              Keep it
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={submitting}
              className="btn btn-primary"
            >
              {submitting ? "Deleting…" : "Delete"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={onCancel} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? "Saving…" : initial ? "Save changes" : "Add transaction"}
            </button>
          </div>
          {onDelete && (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="btn btn-secondary w-full"
            >
              Delete transaction
            </button>
          )}
        </div>
      )}
    </form>
  );
}
