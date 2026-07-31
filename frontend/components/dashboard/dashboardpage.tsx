"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import DashboardHeader from "./dashboard-header";
import OverviewCards from "./overview-cards";
import FinancialInsights from "./financial-insights";
import MarketOverview from "./market-overview";
import PortfolioSummary from "./portfolio-summary";
import RecentTransactions from "./recent-transactions";
import Watchlist from "./watchlist";


export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-slate-400">Loading dashboard...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6">

      <div className="max-w-7xl mx-auto space-y-8">


        {/* Dashboard Top Header */}
        <DashboardHeader userName={user?.username} />


        {/* Main Financial Overview */}
        <OverviewCards />


        {/* Portfolio + Market */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <PortfolioSummary />

          <MarketOverview />

        </div>


        {/* Insights Section */}
        <FinancialInsights />


        {/* Transactions + Watchlist */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <RecentTransactions />

          <Watchlist />

        </div>


      </div>

    </main>
  );
}
