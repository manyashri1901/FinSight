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
    let ignore = false;

    async function loadInitial() {
      setError(null);
      try {
        const result = await analyticsService.monthlySummary();
        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Could not reach the server. Please try again."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadInitial();

    return () => {
      ignore = true;
    };
  }, []);

  return { data, isLoading, error, refresh: fetchSummary };
}
