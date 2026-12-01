"use client";

import PortfolioChart from "@/components/charts/portfolio-chart";
import Alert from "@/components/shared/alert";
import { useMonthlySummary } from "@/hooks/use-monthly-summary";
import { formatMonthShort } from "@/lib/dates";

export default function PortfolioSummary() {
  const { data, isLoading, error } = useMonthlySummary();

  const chartData = [...data]
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((row) => ({
      month: formatMonthShort(row.month),
      balance: row.cumulative_balance,
    }));

  const isEmpty =
    chartData.length === 0 ||
    chartData.every((row) => row.balance === 0);

  return (
    <div className="card">
      <div className="mb-4">
        <h2 className="text-base font-semibold">Balance over time</h2>
        <p className="text-sm text-muted-foreground">
          Running total at the end of each month
        </p>
      </div>

      {isLoading && (
        <div className="flex h-75 items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading chart…</p>
        </div>
      )}

      {!isLoading && error && (
        <Alert>Couldn&apos;t load balance history. {error}</Alert>
      )}

      {!isLoading && !error && isEmpty && (
        <div className="flex h-75 items-center justify-center text-center">
          <p className="text-sm text-muted-foreground">
            No balance history yet. Add a transaction to see this chart.
          </p>
        </div>
      )}

      {!isLoading && !error && !isEmpty && <PortfolioChart data={chartData} />}
    </div>
  );
}
