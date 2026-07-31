"use client";

interface DashboardHeaderProps {
  userName?: string;
}

export default function DashboardHeader({
  userName = "Investor",
}: DashboardHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-emerald-500/10 md:flex-row md:items-center">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">
          Welcome back, {userName} 👋
        </h1>

        <p className="mt-1 text-sm text-slate-400">
          Track your portfolio performance and market trends.
        </p>
      </div>

      <div className="text-sm text-slate-400">
        {new Date().toLocaleDateString()}
      </div>
    </div>
  );
}