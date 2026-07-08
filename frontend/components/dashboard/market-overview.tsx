"use client";

import MarketChart from "@/components/charts/market-chart";

const marketData = [
  {
    period: "Jan",
    inflow: 12000,
    outflow: 5000,
  },
  {
    period: "Feb",
    inflow: 18000,
    outflow: 7000,
  },
  {
    period: "Mar",
    inflow: 25000,
    outflow: 9000,
  },
];

export default function MarketOverview() {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-semibold">
        Market Overview
      </h2>

      <MarketChart data={marketData} />
    </div>
  );
}