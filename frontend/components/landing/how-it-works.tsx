import {
  Briefcase,
  GraduationCap,
  Home,
  ListChecks,
} from "lucide-react";

const steps = [
  {
    title: "Create your account",
    description: "Sign up in under a minute — no credit card, no clutter.",
  },
  {
    title: "Add your income & expenses",
    description: "Log transactions as they happen, or catch up in one go.",
  },
  {
    title: "Get monthly clarity",
    description:
      "See your spending analytics, health score, and what changed — automatically.",
  },
];

const useCases = [
  {
    icon: Briefcase,
    title: "Freelancers & Founders",
    description: "Keep business and personal spending untangled.",
  },
  {
    icon: GraduationCap,
    title: "Students & First Jobs",
    description: "Build good money habits from day one.",
  },
  {
    icon: Home,
    title: "Families & Households",
    description: "See the full picture of shared, everyday expenses.",
  },
  {
    icon: ListChecks,
    title: "Anyone done with spreadsheets",
    description: "Let FinSight do the categorizing for you.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-secondary/40 px-6 py-24">
      <div className="mx-auto max-w-5xl">

        <h2 className="text-center text-3xl font-extrabold text-foreground sm:text-4xl">
          How It Works
        </h2>

        <div className="mx-auto mt-12 max-w-3xl space-y-5">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="flex items-center gap-5 rounded-2xl bg-card p-5 shadow-sm ring-1 ring-border"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                {index + 1}
              </div>

              <div>
                <p className="text-lg font-bold text-foreground">
                  {step.title}
                </p>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Use cases */}
        <p className="mt-20 text-center text-sm font-semibold tracking-wide text-primary">
          Use Cases
        </p>
        <h3 className="mt-2 text-center text-2xl font-extrabold text-foreground sm:text-3xl">
          Built for real life
        </h3>

        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-2">
          {useCases.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-4 rounded-2xl bg-card p-5 ring-1 ring-border"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <item.icon className="h-5 w-5" />
              </div>

              <div>
                <p className="font-bold text-foreground">{item.title}</p>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
