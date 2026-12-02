import { CHART_COLORS } from "@/constants/charts";
import type { CategoryTotal } from "@/types/analytics";

export interface CategoryRow {
  category: string;
  amount: number;
  /** Share of all spending, 0-100 */
  percent: number;
  /** The slice colour: one of five, or grey for everything else */
  fill: string;
}

const OTHER = "Other";

/**
 * Every category with its share and its colour. The five largest get their own
 * colour; the rest, and anything actually named "Other", are grey.
 */
export function toCategoryRows(totals: CategoryTotal[]): CategoryRow[] {
  const sorted = totals
    .filter((t) => t.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const total = sorted.reduce((sum, t) => sum + t.amount, 0);

  const colored = sorted
    .filter((t) => t.category !== OTHER)
    .slice(0, CHART_COLORS.categories.length);

  return sorted.map((t) => {
    const index = colored.indexOf(t);
    return {
      category: t.category,
      amount: t.amount,
      percent: (t.amount / total) * 100,
      fill: index >= 0 ? CHART_COLORS.categories[index] : CHART_COLORS.other,
    };
  });
}

/** The donut: the grey rows are combined into one "Other" slice. */
export function toCategorySlices(totals: CategoryTotal[]): CategoryRow[] {
  const rows = toCategoryRows(totals);
  const named = rows.filter((r) => r.fill !== CHART_COLORS.other);
  const rest = rows.filter((r) => r.fill === CHART_COLORS.other);

  if (rest.length === 0) return named;

  return [
    ...named,
    {
      category: OTHER,
      amount: rest.reduce((sum, r) => sum + r.amount, 0),
      percent: rest.reduce((sum, r) => sum + r.percent, 0),
      fill: CHART_COLORS.other,
    },
  ];
}
