import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  // latin-ext includes the rupee sign
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: {
    default: "FinSight: income and expense tracker",
    template: "%s | FinSight",
  },
  description:
    "Track income and expenses, and see where your money goes each month.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
