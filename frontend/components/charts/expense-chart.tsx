"use client";

import { PieChart, Pie, Tooltip, ResponsiveContainer } from "recharts";
import { formatSignedCurrency } from "@/lib/currency";
import { CHART_COLORS, CHART_TOOLTIP } from "@/constants/charts";
import type { CategorySlice } from "@/lib/category-slices";

export default function ExpenseChart({ data }: { data: CategorySlice[] }) {
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="h-52 w-52 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="category"
              innerRadius={60}
              outerRadius={96}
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

      {/* The legend doubles as the table of values, so the chart never
          depends on telling colours apart */}
      <ul className="w-full min-w-0 flex-1 text-sm">
        {data.map((slice) => (
          <li
            key={slice.category}
            className="flex items-center gap-2 border-b border-border py-2 last:border-b-0"
          >
            <span
              aria-hidden
              className="h-3 w-3 shrink-0 rounded-[2px]"
              style={{ backgroundColor: slice.fill }}
            />
            <span className="min-w-0 flex-1 truncate">{slice.category}</span>
            <span className="tabular-nums text-expense-text">
              {formatSignedCurrency(-slice.amount)}
            </span>
            <span className="w-10 shrink-0 text-right tabular-nums text-muted-foreground">
              {slice.percent < 1 ? "<1" : Math.round(slice.percent)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
