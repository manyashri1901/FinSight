const plans = [
  {
    name: "Free",
    price: "$0",
  },
  {
    name: "Pro",
    price: "$9/month",
  },
  {
    name: "Premium",
    price: "$19/month",
  },
];

export default function Pricing() {
  return (
    <section className="bg-gray-50 px-6 py-20">

      <h2 className="mb-10 text-center text-3xl font-bold">
        Pricing
      </h2>

      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">

        {plans.map((plan) => (
          <div
            key={plan.name}
            className="rounded-xl bg-white p-6 text-center shadow-sm"
          >

            <h3 className="text-xl font-semibold">
              {plan.name}
            </h3>

            <p className="mt-4 text-3xl font-bold">
              {plan.price}
            </p>

            <button className="mt-6 rounded-lg bg-blue-600 px-5 py-2 text-white">
              Choose
            </button>

          </div>
        ))}

      </div>

    </section>
  );
}