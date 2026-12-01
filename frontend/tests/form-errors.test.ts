// F11: validation errors are shown as sentences, never as raw JSON, and the
// amount input blocks values the API would reject.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import TransactionForm from "@/components/dashboard/transaction-form";
import { amountError } from "@/lib/amount";
import { parseValidationDetail, splitFormError } from "@/lib/validation-errors";
import { api, ApiError } from "@/services/api";

// Copied from real responses of the backend
const error = (type: string, field: string, msg: string, ctx?: object) => ({
  type,
  loc: ["body", field],
  msg,
  ctx,
  input: "x",
});

const API_ERRORS = [
  [error("greater_than", "amount", "Input should be greater than 0", { gt: 0 }),
    "Amount must be greater than 0."],
  [error("decimal_max_places", "amount", "Decimal input should have no more than 2 decimal places", { decimal_places: 2 }),
    "Amount can have at most 2 decimal places."],
  [error("decimal_whole_digits", "amount", "Decimal input should have no more than 10 digits before the decimal point", { whole_digits: 10 }),
    "Amount can have at most 10 digits before the decimal point."],
  [error("decimal_max_digits", "amount", "Decimal input should have no more than 12 digits in total", { max_digits: 12 }),
    "Amount can have at most 12 digits."],
  [error("decimal_parsing", "amount", "Input should be a valid decimal"),
    "Amount must be a valid number."],
  [error("decimal_type", "amount", "Decimal input should be an integer, float, string or Decimal object"),
    "Amount must be a valid number."],
  [error("finite_number", "amount", "Input should be a finite number"),
    "Amount must be a valid number."],
  [error("string_too_short", "title", "String should have at least 2 characters", { min_length: 2 }),
    "Title must be at least 2 characters."],
  [error("string_too_long", "title", "String should have at most 100 characters", { max_length: 100 }),
    "Title must be at most 100 characters."],
  [error("enum", "type", "Input should be 'income' or 'expense'"),
    "Choose a valid type."],
  [error("date_from_datetime_parsing", "transaction_date", "Input should be a valid date or datetime, input is too short"),
    "Enter a valid date."],
  [error("missing", "category", "Field required"),
    "Category is required."],
  [error("value_error", "title", "Value error, title cannot be null"),
    "Title is required."],
  [error("value_error", "email", "value is not a valid email address: The part after the @-sign is not valid."),
    "Enter a valid email address."],
  [error("string_too_short", "username", "String should have at least 3 characters", { min_length: 3 }),
    "Name must be at least 3 characters."],
  [error("string_too_long", "password", "String should have at most 128 characters", { max_length: 128 }),
    "Password must be at most 128 characters."],
  [error("string_pattern_mismatch", "code", "String should match pattern '^\\d{6}$'"),
    "Reset code must be 6 digits."],
  [error("something_new", "description", "Some internal wording"),
    "Description isn't valid."],
] as const;

describe("API validation errors", () => {
  it.each(API_ERRORS)("$type on $loc.1 is readable", (raw, expected) => {
    const parsed = parseValidationDetail([raw]);

    expect(parsed?.fieldErrors).toEqual({ [raw.loc[1]]: expected });
    expect(parsed?.message).toBe(expected);
  });

  it("keeps the first message for each field", () => {
    const parsed = parseValidationDetail([
      error("missing", "title", "Field required"),
      error("string_too_short", "title", "x", { min_length: 2 }),
      error("missing", "amount", "Field required"),
    ]);

    expect(parsed?.fieldErrors).toEqual({
      title: "Title is required.",
      amount: "Amount is required.",
    });
  });

  it.each([
    [[{ type: "json_invalid", loc: ["body", 1], msg: "JSON decode error" }]],
    [[{ type: "model_attributes_type", loc: ["body"], msg: "Input should be..." }]],
    [[error("missing", "turnstile_token", "Field required")]],
    [[]],
    [[null]],
  ])("gives a plain sentence when no field fits: %j", (detail) => {
    const parsed = parseValidationDetail(detail);

    expect(parsed?.fieldErrors).toEqual({});
    expect(parsed?.message).toBe(
      "Something in the form wasn't accepted. Please check it and try again."
    );
  });

  it("puts fields a form doesn't show into the general message", () => {
    const failure = new ApiError("all", 422, {
      email: "Enter a valid email address.",
      code: "Reset code must be 6 digits.",
    });

    expect(splitFormError(failure, ["code"])).toEqual({
      fieldErrors: { code: "Reset code must be 6 digits." },
      general: "Enter a valid email address.",
    });
  });

  it("passes other errors through as a general message", () => {
    expect(splitFormError(new ApiError("The demo account is read-only.", 403), ["title"]))
      .toEqual({ fieldErrors: {}, general: "The demo account is read-only." });
  });
});

describe("api client", () => {
  afterEach(() => vi.unstubAllGlobals());

  async function failureFor(status: number, body: unknown): Promise<ApiError> {
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify(body), { status }));
    return api.post("/auth/signup", {}).then(
      () => {
        throw new Error("expected a failure");
      },
      (failure: ApiError) => failure
    );
  }

  it("turns a 422 into field messages", async () => {
    const failure = await failureFor(422, { detail: API_ERRORS.slice(0, 1).map(([raw]) => raw) });

    expect(failure.status).toBe(422);
    expect(failure.fieldErrors).toEqual({ amount: "Amount must be greater than 0." });
    expect(failure.message).not.toMatch(/[[\]{}]|loc|Input should/);
  });

  it.each([
    [{ detail: { unexpected: "shape" } }],
    [{ detail: 12 }],
    [{ other: true }],
    [null],
  ])("never shows raw JSON for %j", async (body) => {
    const failure = await failureFor(500, body);

    expect(failure.message).toBe("Request failed with status 500");
  });

  it("keeps the API's own sentences", async () => {
    const failure = await failureFor(400, { detail: "Email already registered" });

    expect(failure.message).toBe("Email already registered");
  });
});

describe("amount rules", () => {
  it.each(["0.01", "1", "19.9", "100.00", "10.500", ".5", "007", "9999999999.99"])(
    "allows %s",
    (value) => expect(amountError(value)).toBeNull()
  );

  it.each([
    ["", "required"],
    ["0", "greater than 0"],
    ["-5", "greater than 0"],
    ["0.001", "2 decimal places"],
    ["10.555", "2 decimal places"],
    ["10.000000000000000001", "2 decimal places"],
    ["10000000000", "more than 9999999999.99"],
    ["999999999999999999999", "more than 9999999999.99"],
    ["1e11", "in digits"],
    ["1e400", "in digits"],
    ["abc", "in digits"],
    ["Infinity", "in digits"],
  ])("rejects %j", (value, reason) => {
    expect(amountError(value)).toContain(reason);
  });

  it("are set on the amount input, so the browser blocks bad values", () => {
    const html = renderToStaticMarkup(
      createElement(TransactionForm, { onSubmit: async () => {}, onCancel: () => {} })
    );
    const input = html.match(/<input type="number"[^>]*>/)?.[0];

    expect(input).toContain('min="0.01"');
    expect(input).toContain('max="9999999999.99"');
    expect(input).toContain('step="0.01"');
  });
});
