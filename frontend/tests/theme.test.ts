// Every text colour must meet WCAG AA (4.5:1) on every surface.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHART_COLORS } from "@/constants/charts";
import { toCategorySlices } from "@/lib/category-slices";
import { formatAxisCurrency, formatSignedCurrency } from "@/lib/currency";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

function token(name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`--${name} is missing from globals.css`);
  return match[1].trim();
}

type Rgb = [number, number, number];

const hex = (value: string) =>
  [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)) as Rgb;

/** A colour token as drawn on a background (handles "rgb(r g b / a%)"). */
function onto(value: string, background: Rgb): Rgb {
  const translucent = value.match(/rgb\((\d+) (\d+) (\d+) \/ (\d+)%\)/);
  if (!translucent) return hex(value);
  const alpha = Number(translucent[4]) / 100;
  return [0, 1, 2].map(
    (i) => Number(translucent[i + 1]) * alpha + background[i] * (1 - alpha)
  ) as Rgb;
}

function luminance(colour: Rgb): number {
  const [r, g, b] = colour.map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const SURFACES = ["obsidian", "surface", "navy"];
const TEXT = ["ivory", "ivory-65", "gold", "green", "red-text"];
// Chart marks and control borders need 3:1
const NON_TEXT = ["gold", "green", "red", "line-strong"];

describe("palette contrast", () => {
  for (const surface of SURFACES) {
    const background = hex(token(surface));

    it.each(TEXT)(`%s text on ${surface} is at least 4.5:1`, (name) => {
      expect(contrast(onto(token(name), background), background)).toBeGreaterThanOrEqual(4.5);
    });

    it.each(NON_TEXT)(`%s marks on ${surface} are at least 3:1`, (name) => {
      expect(contrast(onto(token(name), background), background)).toBeGreaterThanOrEqual(3);
    });
  }

  it.each(["gold", "gold-hover"])("obsidian labels on %s buttons pass", (name) => {
    expect(contrast(hex(token("obsidian")), hex(token(name)))).toBeGreaterThanOrEqual(4.5);
  });

  it("the banned colour is not used", () => {
    expect(css.toLowerCase()).not.toContain("9e0e1b");
  });
});

describe("amounts", () => {
  it("always carry a sign unless zero", () => {
    expect(formatSignedCurrency(85000)).toBe("+₹85,000");
    expect(formatSignedCurrency(-649)).toBe("−₹649");
    expect(formatSignedCurrency(0)).toBe("₹0");
  });

  it("use Indian units on chart axes", () => {
    expect([500, 25000, 150000, -20000000].map(formatAxisCurrency)).toEqual([
      "₹500",
      "₹25k",
      "₹1.5L",
      "−₹2Cr",
    ]);
  });
});

describe("category chart", () => {
  const totals = (names: string[]) =>
    names.map((category, i) => ({ category, amount: 100 - i }));

  it("colours the top five and groups the rest as grey Other", () => {
    const slices = toCategorySlices(totals(["a", "b", "c", "d", "e", "f", "g"]));

    expect(slices.map((s) => s.fill)).toEqual([...CHART_COLORS.categories, CHART_COLORS.other]);
    expect(slices.at(-1)).toMatchObject({ category: "Other", amount: 95 + 94 });
    expect(slices.reduce((sum, s) => sum + s.percent, 0)).toBeCloseTo(100);
  });

  it("puts a category named Other in the grey slice, however large", () => {
    const slices = toCategorySlices(totals(["Other", "a", "b"]));

    expect(slices.map((s) => s.category)).toEqual(["a", "b", "Other"]);
    expect(slices.at(-1)?.fill).toBe(CHART_COLORS.other);
  });

  it("handles no expenses", () => {
    expect(toCategorySlices([])).toEqual([]);
  });
});
