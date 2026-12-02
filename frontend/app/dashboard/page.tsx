import type { Metadata } from "next";
import OverviewCards from "@/components/dashboard/overview-cards";
import FinancialInsights from "@/components/dashboard/financial-insights";
import LatestTransactions from "@/components/dashboard/latest-transactions";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <div className="space-y-4">
      <OverviewCards />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <FinancialInsights />
        <LatestTransactions />
      </div>
    </div>
  );
}
