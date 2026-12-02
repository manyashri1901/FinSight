import type { Metadata, Viewport } from "next";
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
  // iPhone "Add to Home Screen": open full-screen, with the app's own name
  appleWebApp: {
    capable: true,
    title: "FinSight",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the page extend under the notch and home indicator; the layout then
  // keeps its content clear of them with env(safe-area-inset-*)
  viewportFit: "cover",
  themeColor: "#171721",
  colorScheme: "dark",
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
