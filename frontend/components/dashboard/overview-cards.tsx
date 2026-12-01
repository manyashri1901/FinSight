"use client";

import { useTransactions } from "@/hooks/use-transactions";
import { formatSignedCurrency } from "@/lib/currency";

export default function OverviewCards() {
  const { transactions, isLoading } = useTransactions();

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpense;

  const cards = [
    {
      title: "Total income",
      value: formatSignedCurrency(totalIncome),
      color: "text-income",
      note: "All time",
    },
    {
      title: "Total expenses",
      value: formatSignedCurrency(-totalExpense),
      color: "text-expense-text",
      note: "All time",
    },
    {
      title: "Net balance",
      value: formatSignedCurrency(balance),
      color: "text-foreground",
      note: balance > 0 ? "Income is higher than expenses"
        : balance < 0 ? "Expenses are higher than income"
        : "Income and expenses are equal",
      highlight: true,
    },
    {
      title: "Transactions",
      value: `${transactions.length}`,
      color: "text-foreground",
      note: "All time",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div key={card.title} className={card.highlight ? "card-highlight" : "card"}>
          <p className="text-sm text-muted-foreground">{card.title}</p>
          <p className={`mt-1 text-2xl font-semibold tabular-nums ${card.color}`}>
            {isLoading ? "…" : card.value}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {isLoading ? "" : card.note}
          </p>
        </div>
      ))}
    </div>
  );
}
