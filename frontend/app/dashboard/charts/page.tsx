import type { Metadata } from "next";
import MarketOverview from "@/components/dashboard/market-overview";
import PortfolioSummary from "@/components/dashboard/portfolio-summary";

export const metadata: Metadata = { title: "Charts" };

export default function ChartsPage() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <MarketOverview />
      <PortfolioSummary />
    </div>
  );
}
