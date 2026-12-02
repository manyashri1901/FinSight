"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatAxisCurrency, formatSignedCurrency } from "@/lib/currency";
import { niceAxis } from "@/lib/ticks";
import { CHART_AXIS, CHART_COLORS, CHART_GRID, CHART_TOOLTIP } from "@/constants/charts";

interface MonthlyChartData {
  month: string;
  income: number;
  expense: number;
}

interface MarketChartProps {
  data: MonthlyChartData[];
}

export default function MarketChart({ data }: MarketChartProps) {
  const { ticks, domain } = niceAxis(data.flatMap((row) => [row.income, row.expense]));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={2} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid {...CHART_GRID} />
          <XAxis {...CHART_AXIS} width={undefined} dataKey="month" />
          <YAxis
            {...CHART_AXIS}
            ticks={ticks}
            domain={domain}
            interval={0}
            tickFormatter={formatAxisCurrency}
          />
          <Tooltip
            {...CHART_TOOLTIP}
            formatter={(value, name, item) => [
              formatSignedCurrency(
                item.dataKey === "expense" ? -Number(value) : Number(value)
              ),
              String(name),
            ]}
          />
          <Legend
            verticalAlign="top"
            height={36}
            iconType="square"
            // Keep the order of the bars (the default sorts by name)
            itemSorter={null}
            // Legend text stays in a text colour; the swatch carries the series
            formatter={(value) => <span className="text-base text-muted-foreground">{value}</span>}
          />
          <Bar
            dataKey="income"
            name="Income (+)"
            fill={CHART_COLORS.income}
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
          <Bar
            dataKey="expense"
            name="Expenses (−)"
            fill={CHART_COLORS.expense}
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
