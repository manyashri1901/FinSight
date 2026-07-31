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
import { formatCurrency } from "@/lib/currency";

interface MonthlyChartData {
  month: string;
  income: number;
  expense: number;
}

interface MarketChartProps {
  data: MonthlyChartData[];
}

export default function MarketChart({ data }: MarketChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-slate-400">
        No data available
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="rgba(255,255,255,0.1)"
          />

          <XAxis
            dataKey="month"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#94a3b8" }}
          />

          <YAxis
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#94a3b8" }}
            tickFormatter={(value) =>
              `₹${value / 1000}k`
            }
          />

          <Tooltip
            formatter={(value, name) => [
              formatCurrency(Number(value)),
              String(name),
            ]}
            contentStyle={{
              backgroundColor: "rgba(13, 13, 18, 0.9)",
              backdropFilter: "blur(12px)",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}
            labelStyle={{ color: "#f1f5f9" }}
            itemStyle={{ color: "#cbd5e1" }}
          />

          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            wrapperStyle={{ color: "#94a3b8" }}
          />

          <Bar
            dataKey="income"
            name="Income"
            fill="#10b981"
            radius={[4, 4, 0, 0]}
          />

          <Bar
            dataKey="expense"
            name="Expense"
            fill="#fb7185"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}