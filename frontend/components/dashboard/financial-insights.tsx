"use client";

import { AlertCircle } from "lucide-react";
import { useMonthlySummary } from "@/hooks/use-monthly-summary";
import { useTransactions } from "@/hooks/use-transactions";
import { formatCurrency } from "@/lib/currency";
import type { MonthlySummary } from "@/types/analytics";
import type { Transaction } from "@/types/transaction";

interface Insight {
  text: string;
  color: string;
}

// "Current month" = the most recent month present in the monthly summary,
// not the real-world calendar month — useMonthlySummary() only returns
// months that actually have transactions, so tying this to today's date
// would invent a phantom zero-data month whenever nothing's been logged
// yet this calendar month.

function getMomSpendingInsight(monthly: MonthlySummary[]): Insight {
  if (monthly.length < 2) {
    return {
      text: "Not enough history yet — add transactions across more months to see spending trends.",
      color: "text-slate-400",
    };
  }

  const current = monthly[monthly.length - 1];
  const previous = monthly[monthly.length - 2];

  if (previous.expense === 0) {
    return current.expense === 0
      ? {
          text: "No spending recorded in the last two months.",
          color: "text-slate-400",
        }
      : {
          text: `You spent ${formatCurrency(current.expense)} this month — no spending last month to compare against.`,
          color: "text-slate-400",
        };
  }

  const pctChange =
    ((current.expense - previous.expense) / previous.expense) * 100;
  const rounded = Math.abs(pctChange).toFixed(0);

  if (pctChange > 0) {
    return {
      text: `Spending is up ${rounded}% vs last month (${formatCurrency(current.expense)} vs ${formatCurrency(previous.expense)}).`,
      color: "text-red-400",
    };
  }
  if (pctChange < 0) {
    return {
      text: `Spending is down ${rounded}% vs last month (${formatCurrency(current.expense)} vs ${formatCurrency(previous.expense)}).`,
      color: "text-emerald-400",
    };
  }
  return {
    text: `Spending is flat vs last month, both at ${formatCurrency(current.expense)}.`,
    color: "text-slate-400",
  };
}

function getTopCategoryInsight(
  monthly: MonthlySummary[],
  transactions: Transaction[]
): Insight {
  const currentMonthKey = monthly[monthly.length - 1]?.month;
  if (!currentMonthKey) {
    return {
      text: "Add a transaction to see your top spending category.",
      color: "text-slate-400",
    };
  }

  const currentMonthExpenses = transactions.filter(
    (t) =>
      t.type === "expense" &&
      t.transaction_date.slice(0, 7) === currentMonthKey
  );

  if (currentMonthExpenses.length === 0) {
    return {
      text: "No expenses recorded this month yet.",
      color: "text-slate-400",
    };
  }

  const totals = new Map<string, number>();
  let totalExpense = 0;
  for (const t of currentMonthExpenses) {
    const amount = Number(t.amount);
    totals.set(t.category, (totals.get(t.category) ?? 0) + amount);
    totalExpense += amount;
  }

  if (totalExpense === 0) {
    return {
      text: "No expenses recorded this month yet.",
      color: "text-slate-400",
    };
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

  return {
    text: `${topCategory} is your biggest expense at ${pct.toFixed(0)}% of spending (${formatCurrency(topAmount)}).`,
    color: "text-slate-300",
  };
}

function getNetPositionInsight(monthly: MonthlySummary[]): Insight {
  const current = monthly[monthly.length - 1];
  if (!current) {
    return {
      text: "Add a transaction to see your net position.",
      color: "text-slate-400",
    };
  }

  if (current.net > 0) {
    return {
      text: `You're positive this month by ${formatCurrency(current.net)}.`,
      color: "text-emerald-400",
    };
  }
  if (current.net < 0) {
    return {
      text: `You're negative this month by ${formatCurrency(Math.abs(current.net))}.`,
      color: "text-red-400",
    };
  }
  return {
    text: "You're exactly break-even this month.",
    color: "text-slate-400",
  };
}

function getSavingsRateInsight(monthly: MonthlySummary[]): Insight {
  const current = monthly[monthly.length - 1];
  if (!current) {
    return {
      text: "Add income and expenses to calculate your savings rate.",
      color: "text-slate-400",
    };
  }
  if (current.income === 0) {
    return {
      text: "Add income transactions to calculate your savings rate.",
      color: "text-slate-400",
    };
  }

  const rate = ((current.income - current.expense) / current.income) * 100;
  const rounded = rate.toFixed(0);

  if (rate > 0) {
    return {
      text: `You're saving ${rounded}% of your income this month.`,
      color: "text-emerald-400",
    };
  }
  if (rate < 0) {
    return {
      text: `You're spending ${Math.abs(Number(rounded))}% more than you earn this month.`,
      color: "text-red-400",
    };
  }
  return {
    text: "You're saving 0% of your income this month — spending matches income exactly.",
    color: "text-slate-400",
  };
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

  const insights: Insight[] =
    !isLoading && !error
      ? [
          getMomSpendingInsight(monthly),
          getTopCategoryInsight(monthly, transactions),
          getNetPositionInsight(monthly),
          getSavingsRateInsight(monthly),
        ]
      : [];

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-emerald-500/10">
      <h2 className="mb-5 text-xl font-semibold text-slate-100">
        Financial Insights
      </h2>

      {isLoading && (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-11 animate-pulse rounded-lg border border-white/10 bg-white/5"
            />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-slate-400">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
          Couldn&apos;t load insights. {error}
        </div>
      )}

      {!isLoading && !error && (
        <div className="space-y-3">
          {insights.map((insight, index) => (
            <div
              key={index}
              className={`rounded-lg border border-white/10 bg-white/5 p-3 text-sm ${insight.color}`}
            >
              💡 {insight.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
