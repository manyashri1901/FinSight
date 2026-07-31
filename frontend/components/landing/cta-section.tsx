import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTASection() {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-primary to-orange-400 px-6 py-24 text-center">

      <div className="pointer-events-none absolute -top-16 -left-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-3xl font-extrabold text-primary-foreground sm:text-4xl">
          Ready to actually understand your money?
        </h2>

        <p className="mt-4 text-primary-foreground/85">
          Join FinSight and turn your everyday spending into clarity — free
          to start, no card required.
        </p>

        <Link
          href="/signup"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-primary shadow-lg transition hover:bg-white/90"
        >
          Create your free account
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

    </section>
  );
}
