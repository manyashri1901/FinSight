"use client";

import Link from "next/link";

const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
  },
  {
    name: "Portfolio",
    path: "/portfolio",
  },
  {
    name: "Stocks",
    path: "/stocks",
  },
  {
    name: "Transactions",
    path: "/transactions",
  },
  {
    name: "Analytics",
    path: "/analytics",
  },
];

export default function Sidebar() {
  return (
    <aside className="hidden min-h-screen w-64 border-r bg-white p-6 md:block">
      <h2 className="mb-8 text-xl font-bold text-blue-600">
        FinSight
      </h2>

      <div className="space-y-3">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            href={item.path}
            className="block rounded-lg px-4 py-3 text-gray-600 hover:bg-blue-50 hover:text-blue-600"
          >
            {item.name}
          </Link>
        ))}
      </div>
    </aside>
  );
}