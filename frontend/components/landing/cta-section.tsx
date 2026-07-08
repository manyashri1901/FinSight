import Link from "next/link";

export default function CTASection() {
  return (
    <section className="bg-blue-600 px-6 py-20 text-center text-white">

      <h2 className="text-4xl font-bold">
        Start Building Your Financial Future
      </h2>

      <p className="mt-4 text-blue-100">
        Track, analyze, and grow your investments with FinSight.
      </p>

      <Link
        href="/signup"
        className="mt-8 inline-block rounded-lg bg-white px-6 py-3 text-blue-600"
      >
        Start Now
      </Link>

    </section>
  );
}