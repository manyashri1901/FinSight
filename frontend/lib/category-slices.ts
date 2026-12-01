import { CHART_COLORS } from "@/constants/charts";
import type { CategoryTotal } from "@/types/analytics";

export interface CategorySlice {
  category: string;
  amount: number;
  /** Share of all spending, 0-100 */
  percent: number;
  fill: string;
}

const OTHER = "Other";

/**
 * The five largest categories get their own colour. Everything else, along
 * with anything actually named "Other", is combined into one grey slice.
 */
export function toCategorySlices(totals: CategoryTotal[]): CategorySlice[] {
  const sorted = totals
    .filter((t) => t.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const total = sorted.reduce((sum, t) => sum + t.amount, 0);

  const named = sorted
    .filter((t) => t.category !== OTHER)
    .slice(0, CHART_COLORS.categories.length);
  const rest = sorted.filter((t) => !named.includes(t));
  const restAmount = rest.reduce((sum, t) => sum + t.amount, 0);

  const slices = named.map((t, i) => ({
    category: t.category,
    amount: t.amount,
    fill: CHART_COLORS.categories[i] as string,
  }));
  if (restAmount > 0) {
    slices.push({ category: OTHER, amount: restAmount, fill: CHART_COLORS.other });
  }

  return slices.map((s) => ({ ...s, percent: (s.amount / total) * 100 }));
}
