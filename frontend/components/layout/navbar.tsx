"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex h-16 items-center justify-between border-b bg-white px-6">
      {/* Logo */}
      <Link
        href="/"
        className="text-2xl font-bold text-blue-600"
      >
        FinSight
      </Link>

      {/* Desktop Menu */}
      <div className="hidden items-center gap-8 md:flex">
        <Link
          href="/dashboard"
          className="text-gray-600 hover:text-blue-600"
        >
          Dashboard
        </Link>

        <Link
          href="/portfolio"
          className="text-gray-600 hover:text-blue-600"
        >
          Portfolio
        </Link>

        <Link
          href="/markets"
          className="text-gray-600 hover:text-blue-600"
        >
          Markets
        </Link>

        <Link
          href="/transactions"
          className="text-gray-600 hover:text-blue-600"
        >
          Transactions
        </Link>
      </div>

      {/* Profile */}
      <button className="rounded-full bg-blue-100 px-4 py-2 text-sm text-blue-600">
        Profile
      </button>
    </nav>
  );
}