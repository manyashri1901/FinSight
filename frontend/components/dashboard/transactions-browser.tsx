"use client";

import { useState } from "react";
import { useTransactions } from "@/hooks/use-transactions";
import { formatSignedCurrency } from "@/lib/currency";
import { formatMonthName } from "@/lib/dates";
import {
  NO_FILTERS,
  categoriesIn,
  filterTransactions,
  hasActiveFilters,
  monthsIn,
  sortByDate,
  type TransactionFilters,
} from "@/lib/transaction-filters";
import Alert from "@/components/shared/alert";
import TransactionRows from "@/components/dashboard/transaction-rows";
import { useTransactionEditor } from "@/components/dashboard/transaction-editor";

const PAGE_SIZE = 50;

/** The full list, with search and filters by type, category and month. */
export default function TransactionsBrowser() {
  const { transactions, isLoading, error } = useTransactions();
  const { readOnly, openCreate } = useTransactionEditor();
  const [filters, setFilters] = useState<TransactionFilters>(NO_FILTERS);
  const [shown, setShown] = useState(PAGE_SIZE);

  const change = (next: Partial<TransactionFilters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setShown(PAGE_SIZE);
  };

  const matches = sortByDate(filterTransactions(transactions, filters));
  const visible = matches.slice(0, shown);
  const filtered = hasActiveFilters(filters);

  const income = matches
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const expense = matches
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div className="card">
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-4"
      >
        <label className="field-label col-span-2 md:col-span-4">
          Search
          <input
            type="search"
            name="search"
            value={filters.search}
            onChange={(e) => change({ search: e.target.value })}
            placeholder="Title, category or note"
            autoComplete="off"
            className="field"
          />
        </label>

        <label className="field-label">
          Type
          <select
            name="type"
            value={filters.type}
            onChange={(e) => change({ type: e.target.value as TransactionFilters["type"] })}
            className="field"
          >
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>
        </label>

        <label className="field-label">
          Month
          <select
            name="month"
            value={filters.month}
            onChange={(e) => change({ month: e.target.value })}
            className="field"
          >
            <option value="">All time</option>
            {monthsIn(transactions).map((month) => (
              <option key={month} value={month}>
                {formatMonthName(month)}
              </option>
            ))}
          </select>
        </label>

        <label className="field-label col-span-2 md:col-span-2">
          Category
          <select
            name="category"
            value={filters.category}
            onChange={(e) => change({ category: e.target.value })}
            className="field"
          >
            <option value="">All categories</option>
            {categoriesIn(transactions).map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border pt-3 text-base">
        <p role="status" aria-live="polite" className="text-muted-foreground">
          {isLoading
            ? "Loading…"
            : filtered
              ? `${matches.length} of ${transactions.length} transactions`
              : `${transactions.length} transactions`}
        </p>

        {!isLoading && matches.length > 0 && (
          <p className="tabular-nums">
            <span className="text-income">{formatSignedCurrency(income)}</span>
            <span className="text-muted-foreground"> · </span>
            <span className="text-expense-text">{formatSignedCurrency(-expense)}</span>
          </p>
        )}

        {filtered && (
          <button type="button" onClick={() => change(NO_FILTERS)} className="link-tap">
            Clear filters
          </button>
        )}
      </div>

      <div className="mt-1">
        {error && <Alert>{error}</Alert>}

        {!isLoading && !error && transactions.length === 0 && (
          <div className="py-3">
            <p className="text-base text-muted-foreground">No transactions yet.</p>
            {!readOnly && (
              <button type="button" onClick={openCreate} className="btn btn-primary mt-3">
                Add your first transaction
              </button>
            )}
          </div>
        )}

        {!isLoading && !error && transactions.length > 0 && matches.length === 0 && (
          <p className="py-3 text-base text-muted-foreground">
            No transactions match these filters.
          </p>
        )}

        {visible.length > 0 && <TransactionRows transactions={visible} />}

        {matches.length > visible.length && (
          <button
            type="button"
            onClick={() => setShown(shown + PAGE_SIZE)}
            className="btn btn-secondary mt-3 w-full"
          >
            Show more ({matches.length - visible.length} left)
          </button>
        )}
      </div>
    </div>
  );
}
