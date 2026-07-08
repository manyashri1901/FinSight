"use client";

interface DashboardHeaderProps {
  userName?: string;
}

export default function DashboardHeader({
  userName = "Investor",
}: DashboardHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl bg-white p-6 shadow-sm md:flex-row md:items-center">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {userName} 👋
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Track your portfolio performance and market trends.
        </p>
      </div>

      <div className="text-sm text-gray-500">
        {new Date().toLocaleDateString()}
      </div>
    </div>
  );
}