const steps = [
  "Create your account",
  "Connect your portfolio",
  "Analyze and improve your investments",
];

export default function HowItWorks() {
  return (
    <section className="bg-gray-50 px-6 py-20">

      <h2 className="mb-10 text-center text-3xl font-bold">
        How It Works
      </h2>

      <div className="mx-auto max-w-4xl space-y-5">

        {steps.map((step, index) => (
          <div
            key={step}
            className="flex items-center gap-5 rounded-xl bg-white p-5 shadow-sm"
          >

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white">
              {index + 1}
            </div>

            <p className="text-lg">
              {step}
            </p>

          </div>
        ))}

      </div>

    </section>
  );
}