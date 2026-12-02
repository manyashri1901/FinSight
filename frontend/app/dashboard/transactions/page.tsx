import type { Metadata } from "next";
import TransactionsBrowser from "@/components/dashboard/transactions-browser";

export const metadata: Metadata = { title: "Transactions" };

export default function TransactionsPage() {
  return <TransactionsBrowser />;
}
