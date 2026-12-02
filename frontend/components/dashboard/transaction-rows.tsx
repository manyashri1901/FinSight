"use client";

import { formatSignedCurrency } from "@/lib/currency";
import { formatDay } from "@/lib/dates";
import { useTransactionEditor } from "@/components/dashboard/transaction-editor";
import type { Transaction } from "@/types/transaction";

/**
 * Transactions as a list: title, category and date on the left, the amount on
 * the right. Tapping a row opens it for editing, except in the read-only demo.
 */
export default function TransactionRows({ transactions }: { transactions: Transaction[] }) {
  const { readOnly, openEdit } = useTransactionEditor();

  return (
    <ul aria-label="Transactions">
      {transactions.map((item) => {
        const isIncome = item.type === "income";
        const signed = formatSignedCurrency(
          isIncome ? Number(item.amount) : -Number(item.amount)
        );

        const content = (
          <>
            <span className="min-w-0">
              <span className="block truncate text-base font-medium">{item.title}</span>
              <span className="block truncate text-sm text-muted-foreground">
                {item.category} · {formatDay(item.transaction_date)}
              </span>
            </span>
            <span
              className={`shrink-0 text-base font-medium tabular-nums ${
                isIncome ? "text-income" : "text-expense-text"
              }`}
            >
              <span className="sr-only">{isIncome ? "Income " : "Expense "}</span>
              {signed}
            </span>
          </>
        );

        const row =
          "flex min-h-16 w-full items-center justify-between gap-3 py-2 text-left";

        return (
          <li key={item.id} className="border-b border-border last:border-b-0">
            {readOnly ? (
              <div className={row}>{content}</div>
            ) : (
              <button
                type="button"
                onClick={() => openEdit(item)}
                aria-label={`Edit ${item.title}, ${item.category}, ${formatDay(item.transaction_date)}, ${signed}`}
                className={`${row} -mx-2 w-[calc(100%+1rem)] rounded-md border border-transparent px-2 hover:bg-background`}
              >
                {content}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
