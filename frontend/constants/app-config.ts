/**
 * Password reset emails can't reach real users until a sender domain is
 * verified with Resend. Set NEXT_PUBLIC_PASSWORD_RESET_ENABLED=true once
 * email delivery works.
 */
export const PASSWORD_RESET_ENABLED =
  process.env.NEXT_PUBLIC_PASSWORD_RESET_ENABLED === "true";
