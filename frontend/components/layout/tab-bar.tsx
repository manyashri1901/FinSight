"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { NAV_ITEMS, activeNavItem } from "@/constants/navigation";

/** The phone's bottom tabs, with room for the home indicator on iPhones. */
export function TabBar({ pathname }: { pathname: string }) {
  const active = activeNavItem(pathname);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const isActive = item === active;
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 border-t-2 text-[0.8125rem] font-medium ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground"
                }`}
              >
                <Icon aria-hidden size={22} />
                {item.tabLabel}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The floating + above the tab bar. */
export function AddButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Add transaction"
      className="fixed right-4 z-40 flex h-14 w-14 items-center justify-center rounded-lg border-2 border-background bg-primary text-primary-foreground bottom-[calc(3.5rem+env(safe-area-inset-bottom)+0.75rem)] md:hidden"
    >
      <Plus aria-hidden size={26} strokeWidth={2.25} />
    </button>
  );
}
