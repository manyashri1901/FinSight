import { api } from "./api";
import type { MonthlySummary } from "@/types/analytics";

export const analyticsService = {
  monthlySummary: () => api.get<MonthlySummary[]>("/analytics/monthly-summary"),
};
