"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import AuthShell from "@/components/auth/auth-shell";
import PasswordField from "@/components/auth/password-field";
import TurnstileWidget from "@/components/auth/turnstile-widget";
import Alert from "@/components/shared/alert";
import FieldError from "@/components/shared/field-error";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { splitFormError } from "@/lib/validation-errors";
import { PASSWORD_RESET_ENABLED } from "@/constants/app-config";

export default function LoginPage() {
  const router = useRouter();
  const emailId = useId();
  const { login, user, isAuthenticated, error: authError } = useAuth();
  // Someone trying the demo can still sign in to a real account
  const signedIn = isAuthenticated && !user?.is_demo;

  useEffect(() => {
    if (signedIn) {
      router.replace("/dashboard");
    }
  }, [signedIn, router]);

  const [turnstileToken, setTurnstileToken] = useState("");
  // A captcha token works once. Changing this key gives a fresh widget.
  const [captchaAttempt, setCaptchaAttempt] = useState(0);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fields = useFieldErrors();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    fields.setErrors({});

    if (!turnstileToken) {
      setError("Please complete the verification challenge.");
      return;
    }

    setLoading(true);
    try {
      await login({ email, password, turnstile_token: turnstileToken });
      router.push("/dashboard");
    } catch (err) {
      const { fieldErrors, general } = splitFormError(err, ["email", "password"]);
      fields.setErrors(fieldErrors);
      setError(general);
      setTurnstileToken("");
      setCaptchaAttempt((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Log in">
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {(error || authError) && <Alert>{error || authError}</Alert>}

        <div>
          <label htmlFor={emailId} className="field-label">
            Email
          </label>
          <input
            id={emailId}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              fields.clear("email");
            }}
            required
            className="field"
            {...fields.inputProps("email")}
          />
          <FieldError {...fields.messageProps("email")} />
        </div>

        <PasswordField
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            fields.clear("password");
          }}
          error={fields.messageProps("password").message}
          required
        />

        <TurnstileWidget
          key={captchaAttempt}
          onVerify={setTurnstileToken}
          onExpire={() => setTurnstileToken("")}
        />

        {PASSWORD_RESET_ENABLED && (
          <p className="text-right text-sm">
            <Link href="/forgot-password" className="link-tap">
              Forgot password?
            </Link>
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !turnstileToken}
          className="btn btn-primary w-full"
        >
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="mt-5 text-sm text-muted-foreground">
        No account?{" "}
        <Link href="/signup" className="link-tap">
          Create one
        </Link>
      </p>
    </AuthShell>
  );
}
