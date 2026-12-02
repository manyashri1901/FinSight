"use client";

import Link from "next/link";
import { useTransactions } from "@/hooks/use-transactions";
import { sortByDate } from "@/lib/transaction-filters";
import Alert from "@/components/shared/alert";
import TransactionRows from "@/components/dashboard/transaction-rows";

const LATEST_COUNT = 5;

/** The five newest transactions, with a link to the full list. */
export default function LatestTransactions() {
  const { transactions, isLoading, error } = useTransactions();
  const latest = sortByDate(transactions).slice(0, LATEST_COUNT);

  return (
    <div className="card">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Latest transactions</h2>
        <Link href="/dashboard/transactions" className="link-tap">
          View all
        </Link>
      </div>

      <div className="mt-2">
        {isLoading && (
          <p className="py-2 text-base text-muted-foreground">Loading transactions…</p>
        )}

        {!isLoading && error && <Alert>{error}</Alert>}

        {!isLoading && !error && latest.length === 0 && (
          <p className="py-2 text-base text-muted-foreground">
            No transactions yet. Tap + to add your first.
          </p>
        )}

        {!isLoading && !error && latest.length > 0 && <TransactionRows transactions={latest} />}
      </div>
    </div>
  );
}
