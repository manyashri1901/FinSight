"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import DashboardHeader from "./dashboard-header";
import OverviewCards from "./overview-cards";
import FinancialInsights from "./financial-insights";
import MarketOverview from "./market-overview";
import PortfolioSummary from "./portfolio-summary";
import RecentTransactions from "./recent-transactions";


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
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading dashboard…</p>
      </main>
    );
  }

  const isDemo = Boolean(user?.is_demo);

  return (
    <main className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <DashboardHeader userName={user?.username} />

        {isDemo && (
          <p className="card-highlight py-3 text-sm">
            Demo account with sample data. It&apos;s read-only.{" "}
            <Link href="/signup" className="link">
              Create your own account
            </Link>
          </p>
        )}

        <OverviewCards />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <MarketOverview />
          <PortfolioSummary />
        </div>

        <FinancialInsights />

        <RecentTransactions readOnly={isDemo} />
      </div>
    </main>
  );
}
