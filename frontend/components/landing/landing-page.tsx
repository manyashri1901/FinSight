import Wordmark from "@/components/layout/wordmark";
import { HeaderActions, HeroActions } from "@/components/landing/landing-actions";
import sizes from "@/public/screenshots/sizes.json";

const GITHUB_URL = "https://github.com/manyashri1901/FinSight";

type ShotName = keyof typeof sizes;

/**
 * A screenshot of the real app, taken with the demo account. Phones get a
 * screenshot taken at phone width, so the text stays readable.
 */
function Shot({ name, alt }: { name: string; alt: string }) {
  const desktop = sizes[name as ShotName];
  const phone = sizes[`${name}-phone` as ShotName];
  return (
    <picture>
      <source
        media="(min-width: 768px)"
        srcSet={`/screenshots/${name}.webp`}
        width={desktop.width}
        height={desktop.height}
      />
      <img
        src={`/screenshots/${name}-phone.webp`}
        alt={alt}
        width={phone.width}
        height={phone.height}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-lg border border-border"
      />
    </picture>
  );
}

const FEATURES: {
  title: string;
  text: string;
  shot: string;
  alt: string;
}[] = [
  {
    title: "Spending by category",
    text: "See which categories take the biggest share of your spending, for any month or for all time. A table gives the exact amounts.",
    shot: "feature-categories",
    alt: "Donut chart and table of expenses by category for one month",
  },
  {
    title: "Month-to-month insights",
    text: "Short sentences compare your spending with the month before, name your biggest category and show how much of your income you saved.",
    shot: "feature-insights",
    alt: "Four plain-language insights about spending, such as the change from last month",
  },
  {
    title: "Income, expenses and balance over time",
    text: "Bars show income against expenses for each month. A line shows your running balance.",
    shot: "feature-charts",
    alt: "Bar chart of income and expenses by month, and a line chart of the balance",
  },
];

const STEPS = [
  {
    title: "Try the demo or create an account",
    text: "Open the demo with sample data, or sign up with your email.",
  },
  {
    title: "Add your transactions",
    text: "Enter each income or expense with an amount, a category and a date.",
  },
  {
    title: "See your monthly picture",
    text: "The charts, categories and insights update as you add data.",
  },
];

export default function LandingPage() {
  return (
    <>
      <header className="border-b border-border pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Wordmark />
          <HeaderActions />
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 md:pb-16 md:pt-16">
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
            See where your money goes, and what changed this month.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Track income and spending, see it by category, and compare each month with the last.
          </p>
          <div className="mt-8">
            <HeroActions />
          </div>

          <div className="mt-10 md:mt-14">
            {/* A phone screenshot on phones, a desktop one from tablet width up */}
            <picture>
              <source
                media="(min-width: 768px)"
                srcSet="/screenshots/hero-desktop.webp"
                width={sizes["hero-desktop"].width}
                height={sizes["hero-desktop"].height}
              />
              <img
                src="/screenshots/hero-phone.webp"
                alt="The FinSight overview page with totals, insights and the latest transactions"
                width={sizes["hero-phone"].width}
                height={sizes["hero-phone"].height}
                fetchPriority="high"
                className="mx-auto h-auto w-full max-w-xs rounded-lg border border-border md:max-w-none"
              />
            </picture>
          </div>
        </section>

        <section aria-label="Features" className="border-t border-border">
          <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 md:space-y-20 md:py-16">
            {FEATURES.map((feature, index) => (
              <div
                key={feature.title}
                className="grid items-center gap-6 md:grid-cols-2 md:gap-12"
              >
                <div className={index % 2 === 1 ? "md:order-2" : undefined}>
                  <h2 className="text-2xl font-semibold tracking-tight">{feature.title}</h2>
                  <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
                    {feature.text}
                  </p>
                </div>
                <div className={index % 2 === 1 ? "md:order-1" : undefined}>
                  <Shot name={feature.shot} alt={feature.alt} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="how-it-works" className="border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
            <h2 id="how-it-works" className="text-2xl font-semibold tracking-tight">
              How it works
            </h2>
            <ol className="mt-6 grid gap-4 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="card">
                  <p className="text-base font-medium text-primary">Step {index + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-base text-muted-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-label="Privacy" className="border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <p className="text-lg">Your data is only visible to you.</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-border pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-base text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Built by Manya Shrivastava</p>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="link-tap"
          >
            GitHub
          </a>
        </div>
      </footer>
    </>
  );
}
