"use client";

interface OverviewCard {
  title: string;
  value: string;
  change: string;
  positive?: boolean;
}

interface OverviewCardsProps {
  data?: OverviewCard[];
}

const defaultCards = [
  {
    title: "Portfolio Value",
    value: "$85,240",
    change: "+12.5%",
    positive: true,
  },
  {
    title: "Today's Gain",
    value: "$1,240",
    change: "+2.4%",
    positive: true,
  },
  {
    title: "Total Investment",
    value: "$70,000",
    change: "+8.1%",
    positive: true,
  },
  {
    title: "Total Return",
    value: "18.2%",
    change: "+3.2%",
    positive: true,
  },
];

export default function OverviewCards({
  data = defaultCards,
}: OverviewCardsProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {data.map((card) => (
        <div
          key={card.title}
          className="rounded-xl bg-white p-5 shadow-sm"
        >
          <p className="text-sm text-gray-500">
            {card.title}
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            {card.value}
          </h2>

          <p
            className={`mt-2 text-sm ${
              card.positive
                ? "text-green-600"
                : "text-red-600"
            }`}
          >
            {card.change}
          </p>
        </div>
      ))}
    </div>
  );
}