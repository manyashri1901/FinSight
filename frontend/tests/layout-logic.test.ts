// Logic behind the four pages: navigation, filters, month totals, chart ticks,
// insights, and the files the landing page and "Add to Home Screen" rely on.

import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { NAV_ITEMS, activeNavItem } from "@/constants/navigation";
import { CHART_COLORS } from "@/constants/charts";
import { toCategoryRows, toCategorySlices } from "@/lib/category-slices";
import { formatAxisCurrency } from "@/lib/currency";
import { niceAxis } from "@/lib/ticks";
import {
  NO_FILTERS,
  categoriesIn,
  currentMonth,
  expenseTotalsByCategory,
  filterTransactions,
  hasActiveFilters,
  monthsIn,
  sortByDate,
} from "@/lib/transaction-filters";
import {
  getNetPositionInsight,
  getSavingsRateInsight,
  getSpendingChangeInsight,
  getTopCategoryInsight,
} from "@/components/dashboard/financial-insights";
import type { Transaction } from "@/types/transaction";

const PUBLIC = new URL("../public/", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, PUBLIC));

// ------------------------------------------------------------- navigation

describe("navigation", () => {
  it("has the four pages, with the phone's short labels", () => {
    expect(NAV_ITEMS.map((i) => i.href)).toEqual([
      "/dashboard",
      "/dashboard/charts",
      "/dashboard/categories",
      "/dashboard/transactions",
    ]);
    expect(NAV_ITEMS.map((i) => i.label)).toEqual([
      "Overview",
      "Charts",
      "Categories",
      "Transactions",
    ]);
    expect(NAV_ITEMS.map((i) => i.tabLabel)).toEqual([
      "Home",
      "Charts",
      "Categories",
      "Transactions",
    ]);
    expect(NAV_ITEMS.every((i) => i.description.length > 10 && i.description.endsWith("."))).toBe(true);
  });

  it.each([
    ["/dashboard", "Overview"],
    ["/dashboard/", "Overview"],
    ["/dashboard/charts", "Charts"],
    ["/dashboard/charts/", "Charts"],
    ["/dashboard/categories", "Categories"],
    ["/dashboard/transactions", "Transactions"],
    ["/dashboard/transactions/anything", "Transactions"],
  ])("%s is the %s page", (path, label) => {
    expect(activeNavItem(path).label).toBe(label);
  });
});

// ---------------------------------------------------------------- filters

let nextId = 1;
const txn = (
  title: string,
  category: string,
  date: string,
  amount: number,
  type: "income" | "expense" = "expense",
  description: string | null = null
): Transaction => ({
  id: nextId++,
  user_id: 1,
  title,
  category,
  type,
  amount: amount.toFixed(2),
  transaction_date: date,
  description,
  created_at: "",
  updated_at: "",
});

const DATA = [
  txn("Salary credit", "Salary", "2026-11-01", 85000, "income"),
  txn("House rent", "Rent", "2026-11-01", 22000),
  txn("Swiggy order", "Food delivery", "2026-11-05", 400, "expense", "Biryani for dinner"),
  txn("Uber ride", "Transport", "2026-11-09", 250),
  txn("Uber ride", "Transport", "2026-10-30", 300),
  txn("Zomato order", "Food delivery", "2026-10-12", 600),
  txn("Salary credit", "Salary", "2026-10-01", 85000, "income"),
];

describe("transaction filters", () => {
  const titles = (list: Transaction[]) => list.map((t) => `${t.title} ${t.transaction_date}`);

  it("returns everything when no filter is set", () => {
    expect(filterTransactions(DATA, NO_FILTERS)).toHaveLength(7);
    expect(hasActiveFilters(NO_FILTERS)).toBe(false);
  });

  it("searches title, category and description, ignoring case", () => {
    expect(filterTransactions(DATA, { ...NO_FILTERS, search: "UBER" })).toHaveLength(2);
    expect(filterTransactions(DATA, { ...NO_FILTERS, search: "food" })).toHaveLength(2);
    expect(filterTransactions(DATA, { ...NO_FILTERS, search: "biryani" })).toHaveLength(1);
  });

  it("needs every word of a search to match", () => {
    expect(filterTransactions(DATA, { ...NO_FILTERS, search: "uber transport" })).toHaveLength(2);
    expect(filterTransactions(DATA, { ...NO_FILTERS, search: "uber salary" })).toHaveLength(0);
    expect(filterTransactions(DATA, { ...NO_FILTERS, search: "   " })).toHaveLength(7);
  });

  it("filters by type, category and month", () => {
    expect(filterTransactions(DATA, { ...NO_FILTERS, type: "income" })).toHaveLength(2);
    expect(filterTransactions(DATA, { ...NO_FILTERS, type: "expense" })).toHaveLength(5);
    expect(filterTransactions(DATA, { ...NO_FILTERS, category: "Transport" })).toHaveLength(2);
    expect(filterTransactions(DATA, { ...NO_FILTERS, month: "2026-10" })).toHaveLength(3);
  });

  it("combines filters", () => {
    const result = filterTransactions(DATA, {
      search: "uber",
      type: "expense",
      category: "Transport",
      month: "2026-11",
    });
    expect(titles(result)).toEqual(["Uber ride 2026-11-09"]);
    expect(hasActiveFilters({ ...NO_FILTERS, month: "2026-11" })).toBe(true);
  });

  it("lists categories alphabetically and months newest first", () => {
    expect(categoriesIn(DATA)).toEqual(["Food delivery", "Rent", "Salary", "Transport"]);
    expect(monthsIn(DATA)).toEqual(["2026-11", "2026-10"]);
  });

  it("sorts newest first and keeps same-day entries in a stable order", () => {
    const sorted = sortByDate(DATA);
    expect(sorted[0].transaction_date).toBe("2026-11-09");
    const sameDay = sorted.filter((t) => t.transaction_date === "2026-11-01");
    expect(sameDay.map((t) => t.id)).toEqual([...sameDay.map((t) => t.id)].sort((a, b) => b - a));
  });

  it("does not change the list it is given", () => {
    const copy = [...DATA];
    sortByDate(DATA);
    filterTransactions(DATA, { ...NO_FILTERS, search: "uber" });
    expect(DATA).toEqual(copy);
  });

  it("finds the current month in the user's own time zone", () => {
    expect(currentMonth(new Date(2026, 11, 2, 0, 30))).toBe("2026-12");
    expect(currentMonth(new Date(2027, 0, 1, 0, 5))).toBe("2027-01");
  });
});

describe("category totals by month", () => {
  it("adds up expenses only, largest first", () => {
    expect(expenseTotalsByCategory(DATA, "2026-11")).toEqual([
      { category: "Rent", amount: 22000 },
      { category: "Food delivery", amount: 400 },
      { category: "Transport", amount: 250 },
    ]);
  });

  it("covers every month when the month is empty", () => {
    expect(expenseTotalsByCategory(DATA, "")).toEqual([
      { category: "Rent", amount: 22000 },
      { category: "Food delivery", amount: 1000 },
      { category: "Transport", amount: 550 },
    ]);
  });

  it("is empty for a month with no expenses", () => {
    expect(expenseTotalsByCategory(DATA, "2026-12")).toEqual([]);
  });

  it("gives the same all-time total as the cards on the overview page", () => {
    const allTime = expenseTotalsByCategory(DATA, "").reduce((s, c) => s + c.amount, 0);
    const expenses = DATA.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
    expect(allTime).toBe(expenses);
  });

  it("colours the five largest and shows every category in the table", () => {
    const totals = "ABCDEFGH".split("").map((category, i) => ({ category, amount: 100 - i }));
    const rows = toCategoryRows(totals);

    expect(rows.map((r) => r.category)).toEqual("ABCDEFGH".split(""));
    expect(rows.slice(0, 5).map((r) => r.fill)).toEqual([...CHART_COLORS.categories]);
    expect(rows.slice(5).every((r) => r.fill === CHART_COLORS.other)).toBe(true);
    expect(rows.reduce((s, r) => s + r.percent, 0)).toBeCloseTo(100);

    const slices = toCategorySlices(totals);
    expect(slices.map((s) => s.category)).toEqual(["A", "B", "C", "D", "E", "Other"]);
    expect(slices.at(-1)?.amount).toBe(rows.slice(5).reduce((s, r) => s + r.amount, 0));
  });
});

// ------------------------------------------------------------ chart ticks

describe("chart axes", () => {
  const labels = (values: number[]) => niceAxis(values).ticks.map(formatAxisCurrency);

  it("reads ₹0, ₹50k, ₹1L, ₹1.5L", () => {
    expect(labels([143035])).toEqual(["₹0", "₹50k", "₹1L", "₹1.5L"]);
  });

  it("rounds other ranges the same way", () => {
    expect(labels([98000])).toEqual(["₹0", "₹50k", "₹1L"]);
    expect(labels([4200, 1800])).toEqual(["₹0", "₹2k", "₹4k", "₹6k"]);
    expect(labels([9200000])).toEqual(["₹0", "₹50L", "₹1Cr"]);
  });

  it("includes negative balances", () => {
    const { ticks, domain } = niceAxis([-30000, 120000]);
    expect(ticks).toEqual([-50000, 0, 50000, 100000, 150000]);
    expect(domain).toEqual([-50000, 150000]);
  });

  it("copes with no data", () => {
    expect(niceAxis([])).toEqual({ ticks: [0, 1], domain: [0, 1] });
    expect(niceAxis([0, 0])).toEqual({ ticks: [0, 1], domain: [0, 1] });
  });

  it("always starts at the baseline, covers the data and is evenly spaced", () => {
    for (let i = 0; i < 400; i++) {
      const max = Math.round(10 ** (1 + Math.random() * 6.5) * (0.5 + Math.random()));
      const { ticks, domain } = niceAxis([max, max / 3]);
      const step = ticks[1] - ticks[0];

      expect(ticks[0]).toBe(0);
      expect(domain[1]).toBeGreaterThanOrEqual(max);
      expect(ticks.length).toBeGreaterThanOrEqual(3);
      expect(ticks.length).toBeLessThanOrEqual(7);
      ticks.slice(1).forEach((tick, n) => expect(tick - ticks[n]).toBeCloseTo(step, 5));
      // A step of 1, 2 or 5 times a power of ten
      expect([1, 2, 5]).toContain(Number((step / 10 ** Math.floor(Math.log10(step))).toFixed(6)));
    }
  });
});

// --------------------------------------------------------------- insights

describe("insights", () => {
  const monthly = [
    { month: "2026-10", income: 85000, expense: 50000, net: 35000, cumulative_balance: 35000 },
    { month: "2026-11", income: 85000, expense: 55000, net: 30000, cumulative_balance: 65000 },
  ];

  it("compares complete months by percentage", () => {
    expect(getSpendingChangeInsight(monthly, "2026-12")).toBe(
      "Spending in November 2026 was 10% higher than in October 2026 (₹55,000 against ₹50,000)."
    );
  });

  it("does not compare a month in progress with a complete one", () => {
    const text = getSpendingChangeInsight(monthly, "2026-11");
    expect(text).toBe("So far in November 2026 you've spent ₹55,000. In all of October 2026 you spent ₹50,000.");
    expect(text).not.toMatch(/%|higher|lower/);
  });

  it("says 'so far' for the current month, and not otherwise", () => {
    const current = monthly[1];
    expect(getNetPositionInsight(current, "2026-11")).toMatch(/^So far in November 2026/);
    expect(getNetPositionInsight(current, "2026-12")).toMatch(/^In November 2026/);
    expect(getSavingsRateInsight(current, "2026-11")).toContain("so far in November 2026");
    expect(getSavingsRateInsight(current, "2026-12")).toContain("in November 2026");
    expect(getSavingsRateInsight(current, "2026-12")).toContain("35%");
  });

  it("names the biggest category", () => {
    const text = getTopCategoryInsight("2026-11", DATA, "2026-12");
    expect(text).toContain("Rent is your biggest expense in November 2026");
    expect(text).toContain("97%");
  });
});

// ----------------------------------------------------- app install + images

/** Width and height of a PNG, from its header. */
function pngSize(bytes: Buffer): [number, number] {
  expect(bytes.subarray(1, 4).toString()).toBe("PNG");
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

/** Width and height of a lossy, lossless or extended WebP, from its header. */
function webpSize(bytes: Buffer): [number, number] {
  expect(bytes.toString("ascii", 0, 4)).toBe("RIFF");
  const kind = bytes.toString("ascii", 12, 16);
  if (kind === "VP8 ") return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8X") return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
  const bits = bytes.readUInt32LE(21);
  return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
}

describe("installable app", () => {
  const app = manifest();
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const obsidian = css.match(/--obsidian:\s*([^;]+);/)?.[1].trim();

  it("opens full-screen on the dashboard, in the app's colours", () => {
    expect(app.display).toBe("standalone");
    expect(app.start_url).toBe("/dashboard");
    expect(app.name).toBe("FinSight");
    expect(app.theme_color).toBe(obsidian);
    expect(app.background_color).toBe(obsidian);
  });

  it("lists an icon of each kind phones ask for", () => {
    const icons = app.icons ?? [];
    expect(icons.some((i) => i.sizes === "192x192" && i.purpose === "any")).toBe(true);
    expect(icons.some((i) => i.sizes === "512x512" && i.purpose === "any")).toBe(true);
    expect(icons.some((i) => i.sizes === "512x512" && i.purpose === "maskable")).toBe(true);
  });

  it("points at icon files that exist and are the size they claim", () => {
    for (const icon of app.icons ?? []) {
      const file = icon.src.replace(/^\//, "");
      expect(existsSync(new URL(file, PUBLIC)), icon.src).toBe(true);
      const [w, h] = (icon.sizes as string).split("x").map(Number);
      expect(pngSize(read(file))).toEqual([w, h]);
    }
  });

  it("has an iPhone home-screen icon", () => {
    expect(pngSize(readFileSync(new URL("../app/apple-icon.png", import.meta.url)))).toEqual([180, 180]);
  });
});

describe("landing page screenshots", () => {
  const sizes = JSON.parse(read("screenshots/sizes.json").toString()) as Record<
    string,
    { width: number; height: number }
  >;

  it.each([
    "hero-desktop",
    "hero-phone",
    "feature-categories",
    "feature-categories-phone",
    "feature-insights",
    "feature-insights-phone",
    "feature-charts",
    "feature-charts-phone",
  ])(
    "%s exists and sizes.json matches the file",
    (name) => {
      const bytes = read(`screenshots/${name}.webp`);
      expect(bytes.length).toBeGreaterThan(10_000);
      expect([sizes[name].width, sizes[name].height]).toEqual(webpSize(bytes));
    }
  );

  it("a phone screenshot is tall and a desktop one is wide", () => {
    expect(sizes["hero-phone"].height).toBeGreaterThan(sizes["hero-phone"].width);
    expect(sizes["hero-desktop"].width).toBeGreaterThan(sizes["hero-desktop"].height);
  });
});
