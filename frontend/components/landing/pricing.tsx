import { Check } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    features: [
      "Income & expense tracking",
      "Category-wise analysis",
      "Basic spending analytics",
    ],
    highlighted: false,
  },
  {
    name: "Plus",
    price: "$4",
    period: "/month",
    features: [
      "Everything in Free",
      "Financial health score",
      "Monthly \"What Changed?\" reports",
    ],
    highlighted: true,
  },
  {
    name: "Premium",
    price: "$9",
    period: "/month",
    features: [
      "Everything in Plus",
      "Budget insights & recommendations",
      "Unlimited history & priority support",
    ],
    highlighted: false,
  },
];

export default function Pricing() {
  return (
    <section className="bg-secondary/40 px-6 py-24">
      <div className="mx-auto max-w-5xl">

        <h2 className="text-center text-3xl font-extrabold text-foreground sm:text-4xl">
          Simple, honest pricing
        </h2>
        <p className="mx-auto mt-3 max-w-md text-center text-muted-foreground">
          Start for free. Upgrade only when you want deeper insight.
        </p>

        <div className="mx-auto mt-12 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl bg-card p-7 shadow-sm ring-1 ${
                plan.highlighted
                  ? "ring-2 ring-primary shadow-lg shadow-primary/15"
                  : "ring-border"
              }`}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-bold text-primary-foreground">
                  Most popular
                </span>
              )}

              <h3 className="text-xl font-bold text-foreground">
                {plan.name}
              </h3>

              <p className="mt-4 flex items-baseline justify-center gap-1">
                <span className="text-4xl font-extrabold text-foreground">
                  {plan.price}
                </span>
                <span className="text-sm text-muted-foreground">
                  {plan.period}
                </span>
              </p>

              <ul className="mt-6 space-y-3 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span className="text-foreground/80">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`mt-7 w-full rounded-full py-2.5 font-semibold transition ${
                  plan.highlighted
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-secondary text-foreground hover:bg-secondary/70"
                }`}
              >
                Choose {plan.name}
              </button>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
