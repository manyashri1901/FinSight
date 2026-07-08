"use client";

const insights = [
  "Your technology sector exposure increased by 12%.",
  "Portfolio diversification improved this month.",
  "Consider balancing high-risk investments.",
];

export default function FinancialInsights() {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-semibold">
        Financial Insights
      </h2>

      <div className="space-y-3">
        {insights.map((item, index) => (
          <div
            key={index}
            className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700"
          >
            💡 {item}
          </div>
        ))}
      </div>
    </div>
  );
}