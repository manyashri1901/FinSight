"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import Alert from "@/components/shared/alert";

/** Whether the visitor has a real account open. Someone in the demo counts as a visitor. */
function useSignedIn(): boolean {
  const { user, isAuthenticated } = useAuth();
  return isAuthenticated && !user?.is_demo;
}

/** The header's right-hand side: Log in and Sign up, or a link to the dashboard. */
export function HeaderActions() {
  const signedIn = useSignedIn();

  if (signedIn) {
    return (
      <Link href="/dashboard" className="btn btn-primary">
        Go to dashboard
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/login" className="btn btn-secondary">
        Log in
      </Link>
      <Link href="/signup" className="btn btn-primary">
        Sign up
      </Link>
    </div>
  );
}

/** The two buttons under the headline. */
export function HeroActions() {
  const router = useRouter();
  const { startDemo } = useAuth();
  const signedIn = useSignedIn();
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");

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

  if (signedIn) {
    return (
      <Link href="/dashboard" className="btn btn-primary w-full sm:w-auto">
        Go to dashboard
      </Link>
    );
  }

  return (
    <div>
      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={openDemo}
          disabled={opening}
          className="btn btn-primary w-full sm:w-auto"
        >
          {opening ? "Opening demo…" : "Try demo account"}
        </button>
        <Link href="/signup" className="btn btn-secondary w-full sm:w-auto">
          Create account
        </Link>
      </div>
      <p className="mt-3 text-base text-muted-foreground">
        The demo has read-only sample data. No sign-up needed.
      </p>
    </div>
  );
}
