import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-foreground text-background/70">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 md:flex-row">
        <div>
          <h3 className="text-lg font-extrabold text-background">
            FinSight
          </h3>

          <p className="mt-1 text-sm text-background/50">
            Understand your money, one month at a time.
          </p>
        </div>

        <div className="flex gap-6 text-sm">
          <Link href="/" className="transition hover:text-background">
            Home
          </Link>

          <Link href="/login" className="transition hover:text-background">
            Login
          </Link>

          <Link href="/signup" className="transition hover:text-background">
            Sign Up
          </Link>

          <Link href="/dashboard" className="transition hover:text-background">
            Dashboard
          </Link>
        </div>
      </div>

      <div className="border-t border-background/10 py-4 text-center text-sm text-background/40">
        © 2026 FinSight. All rights reserved.
      </div>
    </footer>
  );
}
