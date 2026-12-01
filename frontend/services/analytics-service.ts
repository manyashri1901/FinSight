import { api } from "./api";
import type { CategoryTotal, MonthlySummary } from "@/types/analytics";

export const analyticsService = {
  monthlySummary: () => api.get<MonthlySummary[]>("/analytics/monthly-summary"),

  /** Expense totals per category, all time, largest first. */
  categoryBreakdown: () => api.get<CategoryTotal[]>("/analytics/category-breakdown"),
};
