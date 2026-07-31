const CURRENCY_LOCALE = "en-IN";
const CURRENCY_CODE = "INR";

export function formatCurrency(
  value: number,
  options: Intl.NumberFormatOptions = {}
): string {
  return new Intl.NumberFormat(CURRENCY_LOCALE, {
    style: "currency",
    currency: CURRENCY_CODE,
    maximumFractionDigits: 0,
    ...options,
  }).format(value);
}
