"use client";

import ExpenseChart from "@/components/charts/expense-chart";
import Alert from "@/components/shared/alert";
import { useAnalytics } from "@/hooks/use-analytics";
import { toCategorySlices } from "@/lib/category-slices";

export default function CategoryBreakdown() {
  const { categories, isLoading, error } = useAnalytics();
  const slices = toCategorySlices(categories);

  return (
    <div className="card h-full">
      <div className="mb-4">
        <h2 className="text-base font-semibold">Spending by category</h2>
        <p className="text-sm text-muted-foreground">All time, expenses only</p>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading chart…</p>
      )}

      {!isLoading && error && <Alert>Couldn&apos;t load categories. {error}</Alert>}

      {!isLoading && !error && slices.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No expenses yet. Add one to see where your money goes.
        </p>
      )}

      {!isLoading && !error && slices.length > 0 && <ExpenseChart data={slices} />}
    </div>
  );
}
