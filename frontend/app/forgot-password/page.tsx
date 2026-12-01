import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ForgotPasswordPage from "@/components/auth/forgot-password-page";
import { PASSWORD_RESET_ENABLED } from "@/constants/app-config";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordRoute() {
  if (!PASSWORD_RESET_ENABLED) notFound();
  return <ForgotPasswordPage />;
}
