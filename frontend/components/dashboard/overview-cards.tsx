"use client";

import { useTransactions } from "@/hooks/use-transactions";
import { formatCurrency } from "@/lib/currency";

export default function OverviewCards() {
  const { transactions, isLoading } = useTransactions();

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpense;

  const balanceStatus =
    balance > 0
      ? { label: "Positive balance", color: "text-emerald-400" }
      : balance < 0
      ? { label: "Negative balance", color: "text-red-400" }
      : { label: "Balance is zero", color: "text-slate-400" };

  const cards = [
    {
      title: "Total Income",
      value: formatCurrency(totalIncome),
      positive: true,
    },
    {
      title: "Total Expenses",
      value: formatCurrency(totalExpense),
      positive: false,
    },
    {
      title: "Net Balance",
      value: formatCurrency(balance),
      positive: balance >= 0,
    },
    {
      title: "Transactions",
      value: `${transactions.length}`,
      positive: true,
    },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 shadow-2xl shadow-emerald-500/10"
        >
          <p className="text-sm text-slate-400">
            {card.title}
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-100">
            {isLoading ? "…" : card.value}
          </h2>

          <p
            className={`mt-2 text-sm ${
              card.title === "Net Balance"
                ? balanceStatus.color
                : card.positive
                ? "text-green-400"
                : "text-red-400"
            }`}
          >
            {card.title === "Net Balance" ? balanceStatus.label : ""}
          </p>
        </div>
      ))}
    </div>
  );
}
