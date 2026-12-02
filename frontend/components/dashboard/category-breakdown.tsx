"use client";

import { useState } from "react";
import ExpenseChart from "@/components/charts/expense-chart";
import { useTransactions } from "@/hooks/use-transactions";
import { toCategoryRows, toCategorySlices } from "@/lib/category-slices";
import { formatSignedCurrency } from "@/lib/currency";
import { formatMonthName } from "@/lib/dates";
import { currentMonth, expenseTotalsByCategory, monthsIn } from "@/lib/transaction-filters";
import Alert from "@/components/shared/alert";

/** Spending by category for one month, or all time. */
export default function CategoryBreakdown() {
  const { transactions, isLoading, error } = useTransactions();
  const thisMonth = currentMonth();
  // The current month is the default, even before it has any transactions
  const [month, setMonth] = useState(thisMonth);

  const months = [...new Set([thisMonth, ...monthsIn(transactions)])].sort().reverse();
  const totals = expenseTotalsByCategory(transactions, month);
  const rows = toCategoryRows(totals);
  const slices = toCategorySlices(totals);
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const period = month ? formatMonthName(month) : "all time";

  return (
    <div className="card">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Spending by category</h2>
          <p className="text-base text-muted-foreground">
            Expenses only, {month ? `for ${period}` : "all time"}
          </p>
        </div>

        <label className="field-label w-full sm:w-72">
          Month
          <select
            name="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="field"
          >
            {months.map((key) => (
              <option key={key} value={key}>
                {formatMonthName(key)}
                {key === thisMonth ? " (this month)" : ""}
              </option>
            ))}
            <option value="">All time</option>
          </select>
        </label>
      </div>

      <div className="mt-5">
        {isLoading && <p className="text-base text-muted-foreground">Loading…</p>}

        {!isLoading && error && <Alert>Couldn&apos;t load categories. {error}</Alert>}

        {!isLoading && !error && rows.length === 0 && (
          <p className="text-base text-muted-foreground">
            No expenses {month ? `in ${period}` : "yet"}.
            {month && " Choose another month, or all time."}
          </p>
        )}

        {!isLoading && !error && rows.length > 0 && (
          <div className="grid items-center gap-6 lg:grid-cols-[14rem_1fr]">
            <ExpenseChart data={slices} />

            <table className="w-full text-base">
              <caption className="sr-only">
                Spending by category for {period}
              </caption>
              <thead>
                <tr className="border-b border-border text-left text-sm text-muted-foreground">
                  <th scope="col" className="py-2 pr-2 font-medium">Category</th>
                  <th scope="col" className="py-2 pr-2 text-right font-medium">Amount</th>
                  <th scope="col" className="py-2 text-right font-medium">Share</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.category} className="border-b border-border">
                    <th scope="row" className="py-3 pr-2 text-left font-normal">
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden
                          className="h-3 w-3 shrink-0 rounded-[2px]"
                          style={{ backgroundColor: row.fill }}
                        />
                        <span className="min-w-0 wrap-break-word">{row.category}</span>
                      </span>
                    </th>
                    <td className="py-3 pr-2 text-right tabular-nums text-expense-text">
                      {formatSignedCurrency(-row.amount)}
                    </td>
                    <td className="w-14 py-3 text-right tabular-nums text-muted-foreground">
                      {row.percent < 1 ? "<1" : Math.round(row.percent)}%
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" className="py-3 pr-2 text-left font-medium">Total</th>
                  <td className="py-3 pr-2 text-right font-medium tabular-nums text-expense-text">
                    {formatSignedCurrency(-total)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
