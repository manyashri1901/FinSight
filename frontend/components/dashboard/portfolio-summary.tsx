"use client";

import { AlertCircle, Inbox } from "lucide-react";
import PortfolioChart from "@/components/charts/portfolio-chart";
import { useMonthlySummary } from "@/hooks/use-monthly-summary";

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// Parsed manually (not via `new Date(...)`) so this works the same for a
// "YYYY-MM" or "YYYY-MM-DD" month string, and never hits the classic JS
// pitfall where date-only ISO strings parse as UTC midnight and can render
// as the previous month in negative-UTC-offset timezones.
function formatMonthLabel(month: string): string {
  const [, monthNumStr] = month.split("-");
  const monthIndex = Number(monthNumStr) - 1;
  return MONTH_LABELS[monthIndex] ?? month;
}

export default function PortfolioSummary() {
  const { data, isLoading, error } = useMonthlySummary();

  const chartData = [...data]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((row) => ({
      month: formatMonthLabel(row.month),
      balance: row.cumulative_balance,
    }));

  const isEmpty =
    chartData.length === 0 ||
    chartData.every((row) => row.balance === 0);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-emerald-500/10">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-slate-100">
          Balance Over Time
        </h2>

        <p className="text-sm text-slate-400">
          Your cumulative running balance across months
        </p>
      </div>

      {isLoading && (
        <div className="flex h-75 w-full items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
        </div>
      )}

      {!isLoading && error && (
        <div className="flex h-75 flex-col items-center justify-center gap-2 text-center">
          <AlertCircle className="h-6 w-6 text-red-400" />
          <p className="text-sm text-slate-400">
            Couldn&apos;t load balance history.
            <br />
            {error}
          </p>
        </div>
      )}

      {!isLoading && !error && isEmpty && (
        <div className="flex h-75 flex-col items-center justify-center gap-2 text-center">
          <Inbox className="h-6 w-6 text-slate-500" />
          <p className="text-sm text-slate-400">
            No balance history yet — add a transaction to see this chart.
          </p>
        </div>
      )}

      {!isLoading && !error && !isEmpty && <PortfolioChart data={chartData} />}
    </div>
  );
}
