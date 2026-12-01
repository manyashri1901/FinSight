"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatAxisCurrency, formatCurrency } from "@/lib/currency";
import { CHART_AXIS, CHART_COLORS, CHART_GRID, CHART_TOOLTIP } from "@/constants/charts";

interface BalanceData {
  month: string;
  balance: number;
}

interface PortfolioChartProps {
  data: BalanceData[];
}

export default function PortfolioChart({ data }: PortfolioChartProps) {
  return (
    <div className="h-75 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid {...CHART_GRID} />
          <XAxis
            {...CHART_AXIS}
            width={undefined}
            dataKey="month"
            padding={{ left: 12, right: 12 }}
          />
          <YAxis {...CHART_AXIS} tickFormatter={formatAxisCurrency} />
          <Tooltip
            {...CHART_TOOLTIP}
            formatter={(value) => [formatCurrency(Number(value)), "Balance"]}
          />
          <Line
            type="linear"
            dataKey="balance"
            stroke={CHART_COLORS.balance}
            strokeWidth={2}
            dot={{ r: 4, fill: CHART_COLORS.balance, stroke: CHART_COLORS.card, strokeWidth: 2 }}
            activeDot={{ r: 6 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
