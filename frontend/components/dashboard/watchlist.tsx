"use client";

const stocks = [
  {
    name: "AAPL",
    price: "₹220",
    change: "+2.4%",
  },
  {
    name: "TSLA",
    price: "₹280",
    change: "-1.2%",
  },
  {
    name: "NVDA",
    price: "₹150",
    change: "+3.1%",
  },
];

export default function Watchlist() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl shadow-emerald-500/10">
      <h2 className="mb-5 text-xl font-semibold text-slate-100">
        Watchlist
      </h2>

      {stocks.map((stock) => (
        <div
          key={stock.name}
          className="flex justify-between border-b border-white/10 py-3 last:border-b-0"
        >
          <span className="font-medium text-slate-200">
            {stock.name}
          </span>

          <span className="text-slate-300">{stock.price}</span>

          <span
            className={
              stock.change.startsWith("+")
                ? "text-green-400"
                : "text-red-400"
            }
          >
            {stock.change}
          </span>
        </div>
      ))}
    </div>
  );
}