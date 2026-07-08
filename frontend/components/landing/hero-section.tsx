"use client";

import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="flex min-h-[600px] items-center bg-gradient-to-br from-blue-50 to-white px-6">
      <div className="mx-auto max-w-6xl">

        <h1 className="max-w-3xl text-5xl font-bold leading-tight text-gray-900">
          Smart Investing.
          <span className="text-blue-600">
            {" "}Simplified.
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-gray-600">
          FinSight helps you track your investments,
          analyze market trends, and make smarter
          financial decisions.
        </p>

        <div className="mt-8 flex gap-4">

          <Link
            href="/dashboard"
            className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
          >
            Get Started
          </Link>

          <Link
            href="/login"
            className="rounded-lg border px-6 py-3"
          >
            Login
          </Link>

        </div>

      </div>
    </section>
  );
}