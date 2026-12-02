import type { CategoryTotal } from "@/types/analytics";
import type { Transaction, TransactionType } from "@/types/transaction";
import { toLocalDateString } from "@/lib/dates";

export interface TransactionFilters {
  search: string;
  type: "all" | TransactionType;
  /** "" means every category */
  category: string;
  /** "YYYY-MM", or "" for all time */
  month: string;
}

export const NO_FILTERS: TransactionFilters = {
  search: "",
  type: "all",
  category: "",
  month: "",
};

export function hasActiveFilters(filters: TransactionFilters): boolean {
  return (
    filters.search.trim() !== "" ||
    filters.type !== "all" ||
    filters.category !== "" ||
    filters.month !== ""
  );
}

export function monthOf(transaction: Transaction): string {
  return transaction.transaction_date.slice(0, 7);
}

/** The current month as "YYYY-MM", in the user's own time zone. */
export function currentMonth(now: Date = new Date()): string {
  return toLocalDateString(now).slice(0, 7);
}

/** Newest first. */
export function sortByDate(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort(
    (a, b) =>
      b.transaction_date.localeCompare(a.transaction_date) || b.id - a.id
  );
}

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters
): Transaction[] {
  const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);

  return transactions.filter((t) => {
    if (filters.type !== "all" && t.type !== filters.type) return false;
    if (filters.category && t.category !== filters.category) return false;
    if (filters.month && monthOf(t) !== filters.month) return false;

    // Every word must appear somewhere in the title, category or description
    const haystack = `${t.title} ${t.category} ${t.description ?? ""}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

/** Distinct categories, alphabetically. */
export function categoriesIn(transactions: Transaction[]): string[] {
  return [...new Set(transactions.map((t) => t.category))].sort((a, b) =>
    a.localeCompare(b)
  );
}

/** Months that have transactions, newest first. */
export function monthsIn(transactions: Transaction[]): string[] {
  return [...new Set(transactions.map(monthOf))].sort().reverse();
}

/** Expense totals per category, largest first. A month of "" means all time. */
export function expenseTotalsByCategory(
  transactions: Transaction[],
  month: string
): CategoryTotal[] {
  const totals = new Map<string, number>();

  for (const t of transactions) {
    if (t.type !== "expense") continue;
    if (month && monthOf(t) !== month) continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + Number(t.amount));
  }

  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}
