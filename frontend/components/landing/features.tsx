const features = [
  {
    title: "Portfolio Tracking",
    description:
      "Monitor investments and portfolio performance in real time.",
  },
  {
    title: "Market Analytics",
    description:
      "Analyze trends using powerful financial charts.",
  },
  {
    title: "Smart Insights",
    description:
      "Get personalized suggestions for your investments.",
  },
];

export default function Features() {
  return (
    <section className="px-6 py-20">

      <h2 className="mb-10 text-center text-3xl font-bold">
        Powerful Features
      </h2>

      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">

        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-xl bg-white p-6 shadow-sm"
          >

            <h3 className="text-xl font-semibold">
              {feature.title}
            </h3>

            <p className="mt-3 text-gray-500">
              {feature.description}
            </p>

          </div>
        ))}

      </div>

    </section>
  );
}