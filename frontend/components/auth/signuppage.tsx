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

export default function SignupPage() {
  const router = useRouter();
  const nameId = useId();
  const emailId = useId();
  const { signup, user, isAuthenticated } = useAuth();
  // Someone trying the demo can still create a real account
  const signedIn = isAuthenticated && !user?.is_demo;

  useEffect(() => {
    if (signedIn) {
      router.replace("/dashboard");
    }
  }, [signedIn, router]);

  const [turnstileToken, setTurnstileToken] = useState("");
  // A captcha token works once. Changing this key gives a fresh widget.
  const [captchaAttempt, setCaptchaAttempt] = useState(0);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fields = useFieldErrors();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    fields.setErrors({});

    if (password !== confirmPassword) {
      fields.setErrors({ confirm: "Passwords do not match." });
      return;
    }

    if (!turnstileToken) {
      setError("Please complete the verification challenge.");
      return;
    }

    setLoading(true);
    try {
      await signup({ username, email, password, turnstile_token: turnstileToken });
      router.push("/dashboard");
    } catch (err) {
      const { fieldErrors, general } = splitFormError(err, ["username", "email", "password"]);
      fields.setErrors(fieldErrors);
      setError(general);
      setTurnstileToken("");
      setCaptchaAttempt((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create account">
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {error && <Alert>{error}</Alert>}

        <div>
          <label htmlFor={nameId} className="field-label">
            Name
          </label>
          <input
            id={nameId}
            type="text"
            autoComplete="name"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              fields.clear("username");
            }}
            required
            minLength={3}
            maxLength={50}
            className="field"
            {...fields.inputProps("username")}
          />
          <FieldError {...fields.messageProps("username")} />
        </div>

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
          label="Password (at least 8 characters)"
          autoComplete="new-password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            fields.clear("password");
          }}
          error={fields.messageProps("password").message}
          required
          minLength={8}
        />

        <PasswordField
          label="Confirm password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(value) => {
            setConfirmPassword(value);
            fields.clear("confirm");
          }}
          error={fields.messageProps("confirm").message}
          required
        />

        <TurnstileWidget
          key={captchaAttempt}
          onVerify={setTurnstileToken}
          onExpire={() => setTurnstileToken("")}
        />

        <button
          type="submit"
          disabled={loading || !turnstileToken}
          className="btn btn-primary w-full"
        >
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="link-tap">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
