import { Quote } from "lucide-react";

const testimonials = [
  {
    name: "Rahul",
    initial: "R",
    text: "I finally know where my salary actually goes every month.",
  },
  {
    name: "Priya",
    initial: "P",
    text: "The \"What Changed?\" view caught a subscription I'd completely forgotten about.",
  },
  {
    name: "Arjun",
    initial: "A",
    text: "My financial health score went from 61 to 84 in three months — genuinely motivating.",
  },
];

export default function Testimonials() {
  return (
    <section className="bg-background px-6 py-24">
      <div className="mx-auto max-w-6xl">

        <h2 className="text-center text-3xl font-extrabold text-foreground sm:text-4xl">
          What Users Say
        </h2>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-border"
            >
              <Quote className="h-6 w-6 text-primary/40" />

              <p className="mt-3 leading-relaxed text-foreground/80">
                &ldquo;{item.text}&rdquo;
              </p>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {item.initial}
                </div>
                <h4 className="font-semibold text-foreground">{item.name}</h4>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
