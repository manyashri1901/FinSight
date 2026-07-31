"use client";

import { useCallback, useEffect, useState } from "react";
import { analyticsService } from "@/services/analytics-service";
import { ApiError } from "@/services/api";
import type { MonthlySummary } from "@/types/analytics";

interface UseMonthlySummaryResult {
  data: MonthlySummary[];
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useMonthlySummary(): UseMonthlySummaryResult {
  const [data, setData] = useState<MonthlySummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await analyticsService.monthlySummary();
      setData(result);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not reach the server. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return { data, isLoading, error, refresh: fetchSummary };
}
