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

interface MarketData {
  period: string;
  inflow: number;
  outflow: number;
}

interface MarketChartProps {
  data: MarketData[];
}

export default function MarketChart({ data }: MarketChartProps) {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-gray-500">
        No market data available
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
          />

          <XAxis
            dataKey="period"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />

          <YAxis
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) =>
              `$${value / 1000}k`
            }
          />

          <Tooltip
            formatter={(value, name) => [
              formatCurrency(Number(value)),
              String(name),
            ]}
            contentStyle={{
              backgroundColor: "white",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
            }}
          />

          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
          />

          <Bar
            dataKey="inflow"
            name="Inflow"
            fill="#3b82f6"
            radius={[4, 4, 0, 0]}
          />

          <Bar
            dataKey="outflow"
            name="Outflow"
            fill="#f43f5e"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}