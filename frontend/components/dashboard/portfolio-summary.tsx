"use client";

import PortfolioChart from "@/components/charts/portfolio-chart";

const portfolioData = [
  { date: "Jan", value: 50000 },
  { date: "Feb", value: 62000 },
  { date: "Mar", value: 72000 },
  { date: "Apr", value: 85000 },
];

export default function PortfolioSummary() {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-xl font-semibold">
          Portfolio Performance
        </h2>

        <p className="text-sm text-gray-500">
          Growth over time
        </p>
      </div>

      <PortfolioChart data={portfolioData} />
    </div>
  );
}