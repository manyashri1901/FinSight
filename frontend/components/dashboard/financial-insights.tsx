"use client";

import { useAnalytics } from "@/hooks/use-analytics";
import { useTransactions } from "@/hooks/use-transactions";
import { formatCurrency } from "@/lib/currency";
import { formatMonthName } from "@/lib/dates";
import { currentMonth } from "@/lib/transaction-filters";
import Alert from "@/components/shared/alert";
import type { MonthlySummary } from "@/types/analytics";
import type { Transaction } from "@/types/transaction";

// Insights describe the most recent months that have transactions. Every
// sentence names its month, and a month that isn't over yet says "so far", so
// a half-finished month is never compared with a complete one as if equal.

export function getSpendingChangeInsight(
  monthly: MonthlySummary[],
  thisMonth: string
): string {
  if (monthly.length < 2) {
    return "Add transactions in more than one month to compare your spending.";
  }

  const current = monthly[monthly.length - 1];
  const previous = monthly[monthly.length - 2];
  const currentName = formatMonthName(current.month);
  const previousName = formatMonthName(previous.month);

  if (current.month === thisMonth) {
    return `So far in ${currentName} you've spent ${formatCurrency(current.expense)}. In all of ${previousName} you spent ${formatCurrency(previous.expense)}.`;
  }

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

export function getTopCategoryInsight(
  month: string,
  transactions: Transaction[],
  thisMonth: string
): string {
  const totals = new Map<string, number>();
  let totalExpense = 0;
  for (const t of transactions) {
    if (t.type !== "expense" || t.transaction_date.slice(0, 7) !== month) continue;
    const amount = Number(t.amount);
    totals.set(t.category, (totals.get(t.category) ?? 0) + amount);
    totalExpense += amount;
  }

  const when = month === thisMonth ? `so far in ${formatMonthName(month)}` : `in ${formatMonthName(month)}`;

  if (totalExpense === 0) {
    return `No expenses are recorded ${when}.`;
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

  return `${topCategory} is your biggest expense ${when}: ${pct.toFixed(0)}% of spending (${formatCurrency(topAmount)}).`;
}

export function getNetPositionInsight(current: MonthlySummary, thisMonth: string): string {
  const name = formatMonthName(current.month);
  const when = current.month === thisMonth ? `So far in ${name}` : `In ${name}`;
  if (current.net > 0) {
    return `${when}, income is ${formatCurrency(current.net)} more than expenses.`;
  }
  if (current.net < 0) {
    return `${when}, expenses are ${formatCurrency(Math.abs(current.net))} more than income.`;
  }
  return `${when}, income and expenses are equal.`;
}

export function getSavingsRateInsight(current: MonthlySummary, thisMonth: string): string {
  const name = formatMonthName(current.month);
  const when = current.month === thisMonth ? `so far in ${name}` : `in ${name}`;
  if (current.income === 0) {
    return `No income is recorded ${when}, so there is no savings rate.`;
  }

  const rate = ((current.income - current.expense) / current.income) * 100;

  if (rate > 0) {
    return `You've saved ${rate.toFixed(0)}% of your income ${when}.`;
  }
  if (rate < 0) {
    return `You've spent ${Math.abs(rate).toFixed(0)}% more than you've earned ${when}.`;
  }
  return `You've spent all of your income ${when}.`;
}

export default function FinancialInsights() {
  const {
    monthly: monthlyRaw,
    isLoading: monthlyLoading,
    error: monthlyError,
  } = useAnalytics();
  const {
    transactions,
    isLoading: txnsLoading,
    error: txnsError,
  } = useTransactions();

  const isLoading = monthlyLoading || txnsLoading;
  const error = monthlyError || txnsError;

  const monthly = [...monthlyRaw].sort((a, b) => a.month.localeCompare(b.month));
  const latest = monthly[monthly.length - 1];
  const thisMonth = currentMonth();

  const insights = !latest
    ? ["Add a transaction to see insights about your spending."]
    : [
        getSpendingChangeInsight(monthly, thisMonth),
        getTopCategoryInsight(latest.month, transactions, thisMonth),
        getNetPositionInsight(latest, thisMonth),
        getSavingsRateInsight(latest, thisMonth),
      ];

  return (
    <div className="card">
      <h2 className="text-lg font-semibold">Insights</h2>

      <div className="mt-3">
        {isLoading && (
          <p className="text-base text-muted-foreground">Loading insights…</p>
        )}

        {!isLoading && error && <Alert>Couldn&apos;t load insights. {error}</Alert>}

        {!isLoading && !error && (
          <ul>
            {insights.map((insight) => (
              <li
                key={insight}
                className="border-b border-border py-3 text-base last:border-b-0"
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
