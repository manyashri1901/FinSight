import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  HeartPulse,
  Lightbulb,
  PieChart,
  Wallet,
} from "lucide-react";

const features = [
  {
    icon: Wallet,
    title: "Income & Expense Tracking",
    description:
      "Log every rupee in and out in seconds — FinSight keeps it all organized for you.",
  },
  {
    icon: PieChart,
    title: "Spending Analytics",
    description:
      "Clear, visual breakdowns that make your everyday habits obvious at a glance.",
  },
  {
    icon: BarChart3,
    title: "Category-wise Analysis",
    description:
      "Know exactly how much goes to food, rent, transport, and everything in between.",
  },
  {
    icon: HeartPulse,
    title: "Financial Health Score",
    description:
      "One friendly number that reflects your saving habits and overall balance.",
  },
  {
    icon: CalendarClock,
    title: '"What Changed?" Comparison',
    description:
      "A monthly check-in that shows what shifted since last month — and why it matters.",
  },
  {
    icon: Lightbulb,
    title: "Budget Insights & Recommendations",
    description:
      "Gentle nudges and smart suggestions that help you spend with intention.",
  },
];

export default function Features() {
  return (
    <section className="bg-background px-6 py-24">
      <div className="mx-auto max-w-6xl">

        {/* Meet FinSight intro */}
        <div className="grid gap-10 md:grid-cols-2 md:items-start">
          <div>
            <span className="text-sm font-semibold tracking-wide text-primary">
              Meet FinSight
            </span>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">
              The clearest way to see your money.
            </h2>
            <Link
              href="/signup"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition hover:bg-foreground/85"
            >
              Explore FinSight
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <p className="text-xl leading-relaxed text-muted-foreground md:text-2xl">
            FinSight isn&apos;t another spreadsheet. It&apos;s a warm, guided
            space that turns your everyday income and expenses into insights
            you can actually act on — every single month.
          </p>
        </div>

        {/* Highlight cards */}
        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex min-h-64 flex-col justify-between rounded-3xl bg-linear-to-br from-primary to-orange-400 p-7 shadow-lg shadow-primary/20 sm:col-span-2">
            <h3 className="text-2xl font-bold leading-snug text-primary-foreground">
              Spending, clearly categorized
            </h3>
            <p className="max-w-xs text-primary-foreground/85">
              See exactly where every rupee goes, broken down by category —
              automatically, no manual tagging.
            </p>
          </div>

          <div className="flex min-h-64 flex-col justify-between rounded-3xl bg-foreground p-7 shadow-lg">
            <h3 className="text-2xl font-bold leading-snug text-background">
              What changed this month?
            </h3>
            <p className="text-background/60">
              We compare this month to last, so you always know what shifted.
            </p>
          </div>

          <div className="flex min-h-64 flex-col justify-between rounded-3xl bg-accent p-7 shadow-lg shadow-accent/20">
            <h3 className="text-2xl font-bold leading-snug text-accent-foreground">
              Your financial health score
            </h3>
            <p className="text-accent-foreground/80">
              One number that reflects your habits and progress over time.
            </p>
          </div>
        </div>

        {/* Feature cards grid */}
        <h3 className="mt-24 text-center text-3xl font-extrabold text-foreground sm:text-4xl">
          Everything you need to feel in control
        </h3>

        <div className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <feature.icon className="h-5 w-5" />
              </div>

              <h4 className="mt-4 text-lg font-bold text-foreground">
                {feature.title}
              </h4>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
