"use client";

import MarketChart from "@/components/charts/market-chart";
import Alert from "@/components/shared/alert";
import { useMonthlySummary } from "@/hooks/use-monthly-summary";
import { formatMonthShort } from "@/lib/dates";

export default function MarketOverview() {
  const { data, isLoading, error } = useMonthlySummary();

  const chartData = [...data]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((row) => ({
      month: formatMonthShort(row.month),
      income: row.income,
      expense: row.expense,
    }));

  const isEmpty =
    chartData.length === 0 ||
    chartData.every((row) => row.income === 0 && row.expense === 0);

  return (
    <div className="card">
      <h2 className="mb-4 text-base font-semibold">Income and expenses by month</h2>

      {isLoading && (
        <div className="flex h-75 items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading chart…</p>
        </div>
      )}

      {!isLoading && error && (
        <Alert>Couldn&apos;t load income and expenses. {error}</Alert>
      )}

      {!isLoading && !error && isEmpty && (
        <div className="flex h-75 items-center justify-center text-center">
          <p className="text-sm text-muted-foreground">
            No income or expenses yet. Add a transaction to see this chart.
          </p>
        </div>
      )}

      {!isLoading && !error && !isEmpty && <MarketChart data={chartData} />}
    </div>
  );
}
