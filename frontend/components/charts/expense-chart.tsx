"use client";

import { PieChart, Pie, Tooltip, ResponsiveContainer } from "recharts";
import { formatSignedCurrency } from "@/lib/currency";
import { CHART_COLORS, CHART_TOOLTIP } from "@/constants/charts";
import type { CategoryRow } from "@/lib/category-slices";

/** The donut. The table beside it gives the exact figures. */
export default function ExpenseChart({ data }: { data: CategoryRow[] }) {
  return (
    <div className="mx-auto h-56 w-56 shrink-0" role="img" aria-label="Donut chart of spending by category; the table lists the figures">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="amount"
            nameKey="category"
            innerRadius={64}
            outerRadius={104}
            startAngle={90}
            endAngle={-270}
            // A 2px gap in the card colour separates neighbouring slices
            stroke={CHART_COLORS.card}
            strokeWidth={2}
            isAnimationActive={false}
          />
          <Tooltip
            {...CHART_TOOLTIP}
            formatter={(value, name) => [
              formatSignedCurrency(-Number(value)),
              String(name),
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
