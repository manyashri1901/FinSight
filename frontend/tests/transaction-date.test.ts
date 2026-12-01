// F8: the form's default date is the user's local date, not the UTC one.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TransactionForm from "@/components/dashboard/transaction-form";

const originalZone = process.env.TZ;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  if (originalZone === undefined) delete process.env.TZ;
  else process.env.TZ = originalZone;
});

/** The value the "Add transaction" form starts with. */
function defaultDate(): string | undefined {
  const html = renderToStaticMarkup(
    createElement(TransactionForm, {
      onSubmit: async () => {},
      onCancel: () => {},
    })
  );
  return html.match(/<input type="date"[^>]*value="([^"]*)"/)?.[1];
}

describe("default transaction date", () => {
  it.each([
    // zone, moment (UTC), expected local date, why, minutes behind UTC
    ["Asia/Kolkata", "2026-11-30T20:00:00Z", "2026-12-01", "1:30 am, UTC is a day behind", -330],
    ["Asia/Kolkata", "2026-12-31T19:00:00Z", "2027-01-01", "just after New Year", -330],
    ["America/Los_Angeles", "2026-12-02T04:00:00Z", "2026-12-01", "8 pm, UTC is a day ahead", 480],
    ["Asia/Kolkata", "2026-03-05T06:30:00Z", "2026-03-05", "noon, with zero padding", -330],
  ])("in %s at %s is %s (%s)", (zone, moment, expected, _why, offset) => {
    process.env.TZ = zone;
    vi.setSystemTime(new Date(moment));
    // Guards against a runtime that ignores TZ, which would prove nothing
    expect(new Date().getTimezoneOffset()).toBe(offset);

    expect(defaultDate()).toBe(expected);
  });

  it("keeps the saved date when editing", () => {
    const html = renderToStaticMarkup(
      createElement(TransactionForm, {
        initial: {
          id: 1,
          user_id: 1,
          title: "Rent",
          amount: "100.00",
          category: "Rent",
          type: "expense",
          transaction_date: "2026-09-10",
          description: null,
          created_at: "",
          updated_at: "",
        },
        onSubmit: async () => {},
        onCancel: () => {},
      })
    );

    expect(html).toContain('value="2026-09-10"');
  });
});
