import type { Metadata } from "next";
import SignupPage from "@/components/auth/signuppage";

export const metadata: Metadata = { title: "Create account" };

export default function SignupRoute() {
  return <SignupPage />;
}
