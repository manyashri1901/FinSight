import { ChartColumn, ChartPie, House, List, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  /** Sidebar label and page heading */
  label: string;
  /** Short label for the phone's tab bar */
  tabLabel: string;
  /** One line under the page heading */
  description: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    tabLabel: "Home",
    description: "Your totals, insights and latest transactions.",
    icon: House,
  },
  {
    href: "/dashboard/charts",
    label: "Charts",
    tabLabel: "Charts",
    description: "Income, expenses and balance, month by month.",
    icon: ChartColumn,
  },
  {
    href: "/dashboard/categories",
    label: "Categories",
    tabLabel: "Categories",
    description: "Where your money goes, by category.",
    icon: ChartPie,
  },
  {
    href: "/dashboard/transactions",
    label: "Transactions",
    tabLabel: "Transactions",
    description: "Search, filter and edit everything you've recorded.",
    icon: List,
  },
];

/** The nav item for a path. "/dashboard" matches only itself. */
export function activeNavItem(pathname: string): NavItem {
  const path = pathname.replace(/\/+$/, "") || "/";
  return (
    NAV_ITEMS.find((item) => item.href === path) ??
    NAV_ITEMS.find((item) => item.href !== "/dashboard" && path.startsWith(`${item.href}/`)) ??
    NAV_ITEMS[0]
  );
}
