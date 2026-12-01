import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl">
          FinSight
        </h1>

        <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
          Track income and expenses, and see where your money goes each month.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/signup"
            className="rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            Create an account
          </Link>

          <Link
            href="/login"
            className="rounded-full border-2 border-border px-7 py-3.5 font-semibold text-foreground transition hover:border-primary hover:text-primary"
          >
            I already have an account
          </Link>
        </div>
      </div>
    </section>
  );
}
