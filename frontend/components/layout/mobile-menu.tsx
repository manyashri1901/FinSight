"use client";

import { useState } from "react";
import Link from "next/link";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(!open)}
        className="rounded-lg border px-3 py-2"
      >
        ☰
      </button>

      {open && (
        <div className="absolute left-0 top-16 w-full bg-white p-5 shadow-md">
          <div className="space-y-4">

            <Link
              href="/dashboard"
              className="block text-gray-700"
            >
              Dashboard
            </Link>

            <Link
              href="/portfolio"
              className="block text-gray-700"
            >
              Portfolio
            </Link>

            <Link
              href="/markets"
              className="block text-gray-700"
            >
              Markets
            </Link>

            <Link
              href="/transactions"
              className="block text-gray-700"
            >
              Transactions
            </Link>

          </div>
        </div>
      )}
    </div>
  );
}