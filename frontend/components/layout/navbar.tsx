"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wallet } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function Navbar() {
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-extrabold text-foreground"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-linear-to-br from-primary to-orange-400 text-primary-foreground">
            <Wallet className="h-4 w-4" />
          </span>
          FinSight
        </Link>

        {/* Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className="text-muted-foreground transition hover:text-primary"
          >
            Home
          </Link>

          <Link
            href="/dashboard"
            className="text-muted-foreground transition hover:text-primary"
          >
            Dashboard
          </Link>

          <a
            href="#features"
            className="text-muted-foreground transition hover:text-primary"
          >
            Features
          </a>

          <a
            href="#pricing"
            className="text-muted-foreground transition hover:text-primary"
          >
            Pricing
          </a>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">

          {isAuthenticated ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">
                {user?.username}
              </span>

              <button
                onClick={handleLogout}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold transition hover:border-primary hover:text-primary"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold transition hover:border-primary hover:text-primary"
              >
                Login
              </Link>

              <Link
                href="/signup"
                className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                Sign Up
              </Link>
            </>
          )}

        </div>

      </div>
    </nav>
  );
}
