"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth-service";
import { ApiError } from "@/services/api";
import AuthShell from "@/components/auth/auth-shell";
import PasswordField from "@/components/auth/password-field";
import Alert from "@/components/shared/alert";

type Step = "request" | "reset" | "done";

const HEADINGS: Record<Step, string> = {
  request: "Reset password",
  reset: "Enter reset code",
  done: "Password updated",
};

export default function ForgotPasswordPage() {
  const router = useRouter();
  const emailId = useId();
  const codeId = useId();

  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");

  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authService.forgotPassword({ email });
      setInfo(res.message);
      setStep("reset");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your email.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword({ email, code, new_password: newPassword });
      setStep("done");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const description = {
    request: "We'll email you a 6-digit reset code.",
    reset: info || `If ${email} is registered, a code is on its way.`,
    done: "You can now log in with your new password.",
  }[step];

  return (
    <AuthShell title={HEADINGS[step]} description={description}>
      {step === "request" && (
        <form onSubmit={handleRequestCode} className="mt-5 space-y-4">
          {error && <Alert>{error}</Alert>}

          <div>
            <label htmlFor={emailId} className="field-label">
              Email
            </label>
            <input
              id={emailId}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="field"
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? "Sending…" : "Send reset code"}
          </button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleResetPassword} className="mt-5 space-y-4">
          {error && <Alert>{error}</Alert>}

          <div>
            <label htmlFor={codeId} className="field-label">
              6-digit code
            </label>
            <input
              id={codeId}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              required
              className="field tracking-widest"
            />
          </div>

          <PasswordField
            label="New password (at least 8 characters)"
            autoComplete="new-password"
            value={newPassword}
            onChange={setNewPassword}
            required
            minLength={8}
          />

          <PasswordField
            label="Confirm new password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            required
          />

          <button type="submit" disabled={loading} className="btn btn-primary w-full">
            {loading ? "Resetting…" : "Reset password"}
          </button>

          <button
            type="button"
            onClick={() => {
              setStep("request");
              setError("");
            }}
            className="btn btn-secondary w-full"
          >
            Use a different email
          </button>
        </form>
      )}

      {step === "done" && (
        <button
          onClick={() => router.push("/login")}
          className="btn btn-primary mt-5 w-full"
        >
          Go to log in
        </button>
      )}

      <p className="mt-5 text-sm">
        <Link href="/login" className="link">
          Back to log in
        </Link>
      </p>
    </AuthShell>
  );
}
