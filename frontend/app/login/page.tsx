import type { Metadata } from "next";
import LoginPage from "@/components/auth/loginpage";

export const metadata: Metadata = { title: "Log in" };

export default function LoginRoute() {
  return <LoginPage />;
}
