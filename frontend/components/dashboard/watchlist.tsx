"use client";

const stocks = [
  {
    name: "AAPL",
    price: "$220",
    change: "+2.4%",
  },
  {
    name: "TSLA",
    price: "$280",
    change: "-1.2%",
  },
  {
    name: "NVDA",
    price: "$150",
    change: "+3.1%",
  },
];

export default function Watchlist() {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-semibold">
        Watchlist
      </h2>

      {stocks.map((stock) => (
        <div
          key={stock.name}
          className="flex justify-between py-3"
        >
          <span className="font-medium">
            {stock.name}
          </span>

          <span>{stock.price}</span>

          <span
            className={
              stock.change.startsWith("+")
                ? "text-green-600"
                : "text-red-600"
            }
          >
            {stock.change}
          </span>
        </div>
      ))}
    </div>
  );
}