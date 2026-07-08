"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface StockData {
  time: string;
  stockPrice: number;
  benchmarkPrice?: number;
}

interface StockPerformanceProps {
  data: StockData[];
  stockName?: string;
}

export default function StockPerformance({
  data,
  stockName = "Stock",
}: StockPerformanceProps) {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value);

  const hasBenchmark =
    data.some((item) => item.benchmarkPrice !== undefined);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-gray-500">
        No stock performance data available
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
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
            dataKey="time"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />

          <YAxis
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) =>
              `$${value}`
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

          <Line
            type="monotone"
            dataKey="stockPrice"
            name={stockName}
            stroke="#10b981"
            strokeWidth={3}
            dot={false}
            activeDot={{
              r: 6,
            }}
          />

          {hasBenchmark && (
            <Line
              type="monotone"
              dataKey="benchmarkPrice"
              name="S&P 500"
              stroke="#64748b"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}