"use client";

import { formatDay } from "@/lib/dates";

interface DashboardHeaderProps {
  userName?: string;
}

function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export default function DashboardHeader({ userName }: DashboardHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-1 border-b border-border pb-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-lg font-semibold tracking-tight">FinSight</p>
        <h1 className="mt-3 text-xl font-semibold">Dashboard</h1>
        {userName && (
          <p className="text-sm text-muted-foreground">Signed in as {userName}</p>
        )}
      </div>

      <p className="text-sm text-muted-foreground">{formatDay(today())}</p>
    </header>
  );
}
