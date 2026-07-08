const testimonials = [
  {
    name: "Rahul",
    text: "FinSight made tracking my investments much easier.",
  },
  {
    name: "Priya",
    text: "The analytics dashboard gives great insights.",
  },
  {
    name: "Arjun",
    text: "A simple and powerful finance platform.",
  },
];

export default function Testimonials() {
  return (
    <section className="px-6 py-20">

      <h2 className="mb-10 text-center text-3xl font-bold">
        What Users Say
      </h2>

      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">

        {testimonials.map((item) => (
          <div
            key={item.name}
            className="rounded-xl bg-white p-6 shadow-sm"
          >

            <p className="text-gray-600">
              "{item.text}"
            </p>

            <h4 className="mt-4 font-semibold">
              {item.name}
            </h4>

          </div>
        ))}

      </div>

    </section>
  );
}