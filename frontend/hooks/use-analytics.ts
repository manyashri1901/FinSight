"use client";

import { useEffect } from "react";
import { useDashboardStore } from "@/store/dashboard-store";

/** Chart data, shared by every component and fetched once. */
export function useAnalytics() {
  const monthly = useDashboardStore((s) => s.monthly);
  const categories = useDashboardStore((s) => s.categories);
  const status = useDashboardStore((s) => s.analyticsStatus);
  const error = useDashboardStore((s) => s.analyticsError);
  const fetchAnalytics = useDashboardStore((s) => s.fetchAnalytics);

  useEffect(() => {
    if (status === "idle") {
      fetchAnalytics();
    }
  }, [status, fetchAnalytics]);

  return {
    monthly,
    categories,
    isLoading: status === "idle" || status === "loading",
    error,
    refresh: fetchAnalytics,
  };
}
