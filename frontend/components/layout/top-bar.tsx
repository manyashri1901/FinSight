"use client";

import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";

interface TopBarProps {
  title: string;
  userName?: string;
  isDemo: boolean;
  logoutLabel: string;
  onLogout: () => void;
}

/** The phone's slim header: the page title, and the account menu at the right. */
export default function TopBar({ title, userName, isDemo, logoutLabel, onLogout }: TopBarProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background pt-[env(safe-area-inset-top)] md:hidden">
      <div className="flex h-14 items-center justify-between pl-4 pr-2">
        <h1 className="truncate text-xl font-semibold">{title}</h1>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Account menu"
          aria-expanded={open}
          aria-controls="account-menu"
          className="flex h-11 w-11 items-center justify-center rounded-md border border-transparent text-muted-foreground hover:text-foreground"
        >
          <UserRound aria-hidden size={22} />
        </button>
      </div>

      {open && (
        <>
          {/* Tapping anywhere else closes the menu */}
          <div
            className="fixed inset-0 z-30"
            onPointerDown={() => setOpen(false)}
            aria-hidden
          />
          <div
            id="account-menu"
            className="absolute right-2 top-full z-40 mt-1 w-64 rounded-lg border border-border bg-card p-3"
          >
            <p className="truncate px-1 text-base font-medium">{userName}</p>
            <p className="px-1 pb-3 text-sm text-muted-foreground">
              {isDemo ? "Demo account (read-only)" : "Signed in"}
            </p>
            <button type="button" onClick={onLogout} className="btn btn-secondary w-full">
              {logoutLabel}
            </button>
          </div>
        </>
      )}
    </header>
  );
}
