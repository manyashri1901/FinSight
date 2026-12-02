"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth-service";
import AuthShell from "@/components/auth/auth-shell";
import PasswordField from "@/components/auth/password-field";
import Alert from "@/components/shared/alert";
import FieldError from "@/components/shared/field-error";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { splitFormError } from "@/lib/validation-errors";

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
  const fields = useFieldErrors();

  const showFailure = (err: unknown, shownFields: string[]) => {
    const { fieldErrors, general } = splitFormError(err, shownFields);
    fields.setErrors(fieldErrors);
    setError(general);
  };

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    fields.setErrors({});
    setLoading(true);
    try {
      const res = await authService.forgotPassword({ email });
      setInfo(res.message);
      setStep("reset");
    } catch (err) {
      showFailure(err, ["email"]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    fields.setErrors({});

    if (!/^\d{6}$/.test(code)) {
      fields.setErrors({ code: "Enter the 6-digit code from your email." });
      return;
    }

    if (newPassword.length < 8) {
      fields.setErrors({ new_password: "New password must be at least 8 characters." });
      return;
    }

    if (newPassword !== confirmPassword) {
      fields.setErrors({ confirm: "Passwords do not match." });
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword({ email, code, new_password: newPassword });
      setStep("done");
    } catch (err) {
      // The email was entered on the previous step, so it has no field here
      showFailure(err, ["code", "new_password"]);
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
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                fields.clear("code");
              }}
              required
              className="field tracking-widest"
              {...fields.inputProps("code")}
            />
            <FieldError {...fields.messageProps("code")} />
          </div>

          <PasswordField
            label="New password (at least 8 characters)"
            autoComplete="new-password"
            value={newPassword}
            onChange={(value) => {
              setNewPassword(value);
              fields.clear("new_password");
            }}
            error={fields.messageProps("new_password").message}
            required
            minLength={8}
          />

          <PasswordField
            label="Confirm new password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(value) => {
              setConfirmPassword(value);
              fields.clear("confirm");
            }}
            error={fields.messageProps("confirm").message}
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
              fields.setErrors({});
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
        <Link href="/login" className="link-tap">
          Back to log in
        </Link>
      </p>
    </AuthShell>
  );
}
