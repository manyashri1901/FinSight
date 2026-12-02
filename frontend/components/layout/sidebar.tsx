"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { NAV_ITEMS, activeNavItem } from "@/constants/navigation";
import { Mark } from "@/components/layout/wordmark";

interface SidebarProps {
  pathname: string;
  userName?: string;
  logoutLabel: string;
  onLogout: () => void;
}

/** A label that appears beside an icon when the sidebar is icons-only (tablet). */
function Tooltip({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-border bg-card px-2.5 py-1.5 text-sm text-foreground group-hover:max-lg:block group-focus-visible:max-lg:block"
    >
      {children}
    </span>
  );
}

const ROW =
  "group relative flex min-h-11 items-center gap-3 rounded-md border px-3 text-base max-lg:justify-center max-lg:px-0";

/** Left navigation: full on desktop, icons only on a tablet, hidden on a phone. */
export default function Sidebar({ pathname, userName, logoutLabel, onLogout }: SidebarProps) {
  const active = activeNavItem(pathname);

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-16 flex-col border-r border-border bg-card px-2 py-3 md:flex lg:w-60 lg:px-3">
      <Link
        href="/"
        aria-label="FinSight home"
        className="mb-4 flex min-h-11 items-center gap-2.5 px-1.5 text-lg font-semibold tracking-tight max-lg:justify-center lg:px-2"
      >
        <Mark />
        <span className="hidden lg:inline">FinSight</span>
      </Link>

      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item === active;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              className={`${ROW} ${
                isActive
                  ? "border-border bg-background text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon
                aria-hidden
                size={20}
                className={isActive ? "text-primary" : undefined}
              />
              <span className="hidden lg:inline">{item.label}</span>
              <Tooltip>{item.label}</Tooltip>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-border pt-3">
        {userName && (
          <p className="mb-1 hidden truncate px-3 text-sm text-muted-foreground lg:block">
            {userName}
          </p>
        )}
        <button
          type="button"
          onClick={onLogout}
          aria-label={logoutLabel}
          className={`${ROW} w-full border-transparent text-muted-foreground hover:text-foreground`}
        >
          <LogOut aria-hidden size={20} />
          <span className="hidden lg:inline">{logoutLabel}</span>
          <Tooltip>
            {logoutLabel}
            {userName ? ` (${userName})` : ""}
          </Tooltip>
        </button>
      </div>
    </aside>
  );
}
