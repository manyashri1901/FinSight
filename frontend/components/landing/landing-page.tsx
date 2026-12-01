"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import Alert from "@/components/shared/alert";

export default function LandingPage() {
  const router = useRouter();
  const { user, isAuthenticated, startDemo } = useAuth();
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");

  // A signed-in user shouldn't have their session replaced by the demo
  const signedIn = isAuthenticated && !user?.is_demo;

  const openDemo = async () => {
    setError("");
    setOpening(true);
    try {
      await startDemo();
      router.push("/dashboard");
    } catch {
      setError("Couldn't open the demo. Please try again in a minute.");
      setOpening(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="w-full max-w-md">
        <h1 className="text-4xl font-semibold tracking-tight">FinSight</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Track income and expenses, and see where your money goes each month.
        </p>

        {error && (
          <div className="mt-6">
            <Alert>{error}</Alert>
          </div>
        )}

        {signedIn ? (
          <Link href="/dashboard" className="btn btn-primary mt-8 w-full sm:w-auto">
            Open your dashboard
          </Link>
        ) : (
          <>
            <button
              type="button"
              onClick={openDemo}
              disabled={opening}
              className="btn btn-primary mt-8 w-full sm:w-auto"
            >
              {opening ? "Opening demo…" : "Try demo account"}
            </button>
            <p className="mt-2 text-sm text-muted-foreground">
              Read-only sample data. No sign-up needed.
            </p>

            <p className="mt-8 flex gap-6 border-t border-border pt-5 text-sm">
              <Link href="/login" className="link">
                Log in
              </Link>
              <Link href="/signup" className="link">
                Create an account
              </Link>
            </p>
          </>
        )}
      </div>
    </main>
  );
}
