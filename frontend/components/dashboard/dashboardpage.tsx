"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { formatDay } from "@/lib/dates";
import DashboardHeader from "./dashboard-header";
import OverviewCards from "./overview-cards";
import FinancialInsights from "./financial-insights";
import MarketOverview from "./market-overview";
import PortfolioSummary from "./portfolio-summary";
import CategoryBreakdown from "./category-breakdown";
import RecentTransactions from "./recent-transactions";

// Keeps a section's heading clear of the sticky header after a jump
const SECTION = "scroll-mt-18";

function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  // Set while the user is logging out on purpose, so the redirect below
  // doesn't send them to the login page instead of the home page
  const leaving = useRef(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !leaving.current) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  const handleLogout = () => {
    leaving.current = true;
    logout();
    router.replace("/");
  };

  if (isLoading || !isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading dashboard…</p>
      </main>
    );
  }

  const isDemo = Boolean(user?.is_demo);

  return (
    <>
      <DashboardHeader
        userName={user?.username}
        logoutLabel={isDemo ? "Exit demo" : "Log out"}
        onLogout={handleLogout}
      />

      <main className="px-4 py-5 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-xl font-semibold">Dashboard</h1>
            <p className="text-sm text-muted-foreground">{formatDay(today())}</p>
          </div>

          {isDemo && (
            <p className="card-highlight py-3 text-sm">
              Demo account with sample data. It&apos;s read-only.{" "}
              <Link href="/signup" className="link">
                Create your own account
              </Link>
            </p>
          )}

          <section id="overview" aria-label="Overview" className={SECTION}>
            <OverviewCards />
          </section>

          <section
            id="charts"
            aria-label="Charts"
            className={`${SECTION} grid grid-cols-1 gap-4 lg:grid-cols-2`}
          >
            <MarketOverview />
            <PortfolioSummary />
          </section>

          <section
            id="categories"
            aria-label="Categories and insights"
            className={`${SECTION} grid grid-cols-1 gap-4 lg:grid-cols-2`}
          >
            <CategoryBreakdown />
            <FinancialInsights />
          </section>

          <section id="transactions" aria-label="Transactions" className={SECTION}>
            <RecentTransactions readOnly={isDemo} />
          </section>
        </div>
      </main>
    </>
  );
}
