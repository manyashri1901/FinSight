"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

/** Each id is a section on the dashboard page. */
export const DASHBOARD_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "charts", label: "Charts" },
  { id: "categories", label: "Categories" },
  { id: "transactions", label: "Transactions" },
] as const;

interface DashboardHeaderProps {
  userName?: string;
  logoutLabel: string;
  onLogout: () => void;
}

export default function DashboardHeader({
  userName,
  logoutLabel,
  onLogout,
}: DashboardHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      {/* Padding outside the max-width box, so edges line up with the page */}
      <div className="px-4 sm:px-6">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          FinSight
        </Link>

        <nav aria-label="Dashboard sections" className="hidden gap-6 md:flex">
          {DASHBOARD_SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              {section.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {userName && (
            <span className="max-w-40 truncate text-sm text-muted-foreground">
              {userName}
            </span>
          )}
          <button type="button" onClick={onLogout} className="btn btn-secondary py-1.5">
            {logoutLabel}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="btn btn-secondary px-2 py-2 md:hidden"
        >
          {menuOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
        </button>
      </div>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-border px-4 pb-4 md:hidden">
          <nav aria-label="Dashboard sections">
            {DASHBOARD_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={() => setMenuOpen(false)}
                className="block border-b border-border py-3 text-sm"
              >
                {section.label}
              </a>
            ))}
          </nav>
          {userName && (
            <p className="mt-3 truncate text-sm text-muted-foreground">
              Signed in as {userName}
            </p>
          )}
          <button type="button" onClick={onLogout} className="btn btn-secondary mt-3 w-full">
            {logoutLabel}
          </button>
        </div>
      )}
    </header>
  );
}
