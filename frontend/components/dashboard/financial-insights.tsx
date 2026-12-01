"use client";

import { useMonthlySummary } from "@/hooks/use-monthly-summary";
import { useTransactions } from "@/hooks/use-transactions";
import { formatCurrency } from "@/lib/currency";
import { formatMonthName } from "@/lib/dates";
import Alert from "@/components/shared/alert";
import type { MonthlySummary } from "@/types/analytics";
import type { Transaction } from "@/types/transaction";

// Insights describe the most recent months that have transactions, which may
// not be the current calendar month, so every sentence names its month.

function getSpendingChangeInsight(monthly: MonthlySummary[]): string {
  if (monthly.length < 2) {
    return "Add transactions in more than one month to compare your spending.";
  }

  const current = monthly[monthly.length - 1];
  const previous = monthly[monthly.length - 2];
  const currentName = formatMonthName(current.month);
  const previousName = formatMonthName(previous.month);

  if (previous.expense === 0) {
    return current.expense === 0
      ? `No spending is recorded for ${previousName} or ${currentName}.`
      : `You spent ${formatCurrency(current.expense)} in ${currentName}. There is no spending in ${previousName} to compare with.`;
  }

  const pctChange =
    ((current.expense - previous.expense) / previous.expense) * 100;
  const rounded = Math.abs(pctChange).toFixed(0);
  const amounts = `(${formatCurrency(current.expense)} against ${formatCurrency(previous.expense)})`;

  if (pctChange > 0) {
    return `Spending in ${currentName} was ${rounded}% higher than in ${previousName} ${amounts}.`;
  }
  if (pctChange < 0) {
    return `Spending in ${currentName} was ${rounded}% lower than in ${previousName} ${amounts}.`;
  }
  return `Spending was the same in ${previousName} and ${currentName}, at ${formatCurrency(current.expense)}.`;
}

function getTopCategoryInsight(
  month: string,
  transactions: Transaction[]
): string {
  const totals = new Map<string, number>();
  let totalExpense = 0;
  for (const t of transactions) {
    if (t.type !== "expense" || t.transaction_date.slice(0, 7) !== month) continue;
    const amount = Number(t.amount);
    totals.set(t.category, (totals.get(t.category) ?? 0) + amount);
    totalExpense += amount;
  }

  if (totalExpense === 0) {
    return `No expenses are recorded for ${formatMonthName(month)}.`;
  }

  let topCategory = "";
  let topAmount = 0;
  for (const [category, amount] of totals) {
    if (amount > topAmount) {
      topCategory = category;
      topAmount = amount;
    }
  }

  const pct = (topAmount / totalExpense) * 100;

  return `${topCategory} was your biggest expense in ${formatMonthName(month)}: ${pct.toFixed(0)}% of spending (${formatCurrency(topAmount)}).`;
}

function getNetPositionInsight(current: MonthlySummary): string {
  const name = formatMonthName(current.month);
  if (current.net > 0) {
    return `In ${name}, income was ${formatCurrency(current.net)} more than expenses.`;
  }
  if (current.net < 0) {
    return `In ${name}, expenses were ${formatCurrency(Math.abs(current.net))} more than income.`;
  }
  return `In ${name}, income and expenses were equal.`;
}

function getSavingsRateInsight(current: MonthlySummary): string {
  const name = formatMonthName(current.month);
  if (current.income === 0) {
    return `No income is recorded for ${name}, so there is no savings rate.`;
  }

  const rate = ((current.income - current.expense) / current.income) * 100;

  if (rate > 0) {
    return `You saved ${rate.toFixed(0)}% of your income in ${name}.`;
  }
  if (rate < 0) {
    return `You spent ${Math.abs(rate).toFixed(0)}% more than you earned in ${name}.`;
  }
  return `You spent all of your income in ${name}.`;
}

export default function FinancialInsights() {
  const {
    data: monthlyRaw,
    isLoading: monthlyLoading,
    error: monthlyError,
  } = useMonthlySummary();
  const {
    transactions,
    isLoading: txnsLoading,
    error: txnsError,
  } = useTransactions();

  const isLoading = monthlyLoading || txnsLoading;
  const error = monthlyError || txnsError;

  const monthly = [...monthlyRaw].sort((a, b) => a.month.localeCompare(b.month));
  const latest = monthly[monthly.length - 1];

  const insights = !latest
    ? ["Add a transaction to see insights about your spending."]
    : [
        getSpendingChangeInsight(monthly),
        getTopCategoryInsight(latest.month, transactions),
        getNetPositionInsight(latest),
        getSavingsRateInsight(latest),
      ];

  return (
    <div className="card">
      <h2 className="text-base font-semibold">Insights</h2>

      <div className="mt-3">
        {isLoading && (
          <p className="text-sm text-muted-foreground">Loading insights…</p>
        )}

        {!isLoading && error && <Alert>Couldn&apos;t load insights. {error}</Alert>}

        {!isLoading && !error && (
          <ul>
            {insights.map((insight) => (
              <li
                key={insight}
                className="border-b border-border py-2.5 text-sm last:border-b-0"
              >
                {insight}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
