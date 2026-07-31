import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-secondary/70 via-background to-background px-6 pt-24 pb-28">

      {/* Soft decorative blobs — no external images */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-accent/15 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl gap-16 lg:grid-cols-2 lg:items-center">

        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-primary shadow-sm ring-1 ring-primary/15">
            <Sparkles className="h-4 w-4" />
            Built for everyday money habits
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] text-foreground sm:text-5xl lg:text-6xl">
            Your money,
            <br />
            <span className="text-primary">finally making sense.</span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
            FinSight tracks every rupee in and out, shows you exactly what
            changed this month, and turns your spending into a health score
            you can actually understand.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary/90"
            >
              Get started — it&apos;s free
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/login"
              className="rounded-full border-2 border-border bg-white px-7 py-3.5 font-semibold text-foreground transition hover:border-primary hover:text-primary"
            >
              I already have an account
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent" />
              No spreadsheets required
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent" />
              Free to start, always
            </span>
          </div>
        </div>

        {/* Decorative mock dashboard card — CSS only, no images */}
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute -bottom-6 -left-6 w-full -rotate-3 rounded-3xl bg-secondary/80 p-6 shadow-xl ring-1 ring-border" />

          <div className="relative rotate-1 rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-border">
            <p className="text-sm font-semibold text-muted-foreground">
              Financial Health Score
            </p>

            <div className="mt-4 flex items-center gap-5">
              <div
                className="relative h-24 w-24 shrink-0 rounded-full"
                style={{
                  background:
                    "conic-gradient(var(--accent) 0deg 295deg, var(--muted) 295deg 360deg)",
                }}
              >
                <div className="absolute inset-2 flex items-center justify-center rounded-full bg-white text-2xl font-extrabold text-foreground">
                  82
                </div>
              </div>

              <div>
                <p className="text-lg font-bold text-accent">Great shape</p>
                <p className="text-sm text-muted-foreground">
                  Up 6 points since last month
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Income</span>
                <span className="font-semibold text-accent">+₹3,200</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Expenses</span>
                <span className="font-semibold text-foreground">-₹2,140</span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="font-medium text-foreground">Saved this month</span>
                <span className="font-bold text-accent">+₹1,060</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
