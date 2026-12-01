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

/** "+₹500", "−₹500" or "₹0", so that colour is never the only signal. */
export function formatSignedCurrency(value: number): string {
  if (value === 0) return formatCurrency(0);
  const sign = value > 0 ? "+" : "−";
  return `${sign}${formatCurrency(Math.abs(value))}`;
}

/** Short axis labels in Indian units: ₹500, ₹20k, ₹1.5L, ₹2Cr */
export function formatAxisCurrency(value: number): string {
  const sign = value < 0 ? "−" : "";
  const abs = Math.abs(value);
  const short = (n: number) => Number(n.toFixed(1)).toString();

  if (abs >= 1e7) return `${sign}₹${short(abs / 1e7)}Cr`;
  if (abs >= 1e5) return `${sign}₹${short(abs / 1e5)}L`;
  if (abs >= 1e3) return `${sign}₹${short(abs / 1e3)}k`;
  return `${sign}₹${abs}`;
}
