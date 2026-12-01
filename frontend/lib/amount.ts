// The same limits the API enforces (backend/app/schemas/transaction_schema.py):
// up to 10 digits before the decimal point and 2 after.

export const AMOUNT_INPUT_LIMITS = {
  min: "0.01",
  max: "9999999999.99",
  step: "0.01",
} as const;

/**
 * Why an amount can't be sent, or null if it can. Checks the typed text, since
 * converting to a number first would hide extra decimal places.
 */
export function amountError(text: string): string | null {
  const value = text.trim();
  if (!value) return "Amount is required.";

  if (Number(value) <= 0) return "Amount must be greater than 0.";

  const parts = value.match(/^(\d*)(?:\.(\d*))?$/);
  if (!parts || !Number.isFinite(Number(value))) {
    return "Enter the amount in digits, such as 1250.50.";
  }

  const [, whole, fraction = ""] = parts;
  if (fraction.replace(/0+$/, "").length > 2) {
    return "Amount can have at most 2 decimal places.";
  }
  if (whole.replace(/^0+/, "").length > 10) {
    return `Amount can't be more than ${AMOUNT_INPUT_LIMITS.max}.`;
  }

  return null;
}
