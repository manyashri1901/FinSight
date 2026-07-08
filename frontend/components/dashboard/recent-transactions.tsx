"use client";

const transactions = [
  {
    name: "Apple Inc.",
    type: "BUY",
    amount: "$1,200",
    date: "Today",
  },
  {
    name: "Tesla",
    type: "SELL",
    amount: "$800",
    date: "Yesterday",
  },
  {
    name: "NVIDIA",
    type: "BUY",
    amount: "$2,000",
    date: "10 July",
  },
];

export default function RecentTransactions() {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-semibold">
        Recent Transactions
      </h2>

      <div className="space-y-4">
        {transactions.map((item) => (
          <div
            key={item.name}
            className="flex justify-between border-b pb-3"
          >
            <div>
              <p className="font-medium">
                {item.name}
              </p>

              <p className="text-sm text-gray-500">
                {item.date}
              </p>
            </div>

            <div className="text-right">
              <p
                className={
                  item.type === "BUY"
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {item.type}
              </p>

              <p>{item.amount}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}