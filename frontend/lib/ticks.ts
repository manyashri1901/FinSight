/**
 * Round tick marks for a money axis: steps of 1, 2 or 5 times a power of ten,
 * so a chart reads ₹0, ₹50k, ₹1L, ₹1.5L instead of ₹0, ₹35k, ₹70k, ₹1.1L.
 */

const MULTIPLES = [1, 2, 5, 10];

export interface AxisScale {
  /** Tick values, ascending. The first and last are the axis ends. */
  ticks: number[];
  domain: [number, number];
}

export function niceAxis(values: number[], targetTicks = 5): AxisScale {
  const finite = values.filter(Number.isFinite);
  // The axis always includes zero, so bars and balances are read from a baseline
  const low = Math.min(0, ...finite);
  const high = Math.max(0, ...finite);

  if (low === 0 && high === 0) {
    return { ticks: [0, 1], domain: [0, 1] };
  }

  const roughStep = (high - low) / (targetTicks - 1);
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step = (MULTIPLES.find((m) => m * magnitude >= roughStep) ?? 10) * magnitude;

  const start = Math.floor(low / step) * step;
  const end = Math.ceil(high / step) * step;

  const ticks: number[] = [];
  // Rounding each product keeps values like 0.1 + 0.2 from drifting
  for (let i = 0; start + i * step <= end + step / 1000; i++) {
    ticks.push(Number((start + i * step).toFixed(6)));
  }

  return { ticks, domain: [ticks[0], ticks[ticks.length - 1]] };
}
