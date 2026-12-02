/** Chart colours. Green and red are reserved for income and expenses. */
export const CHART_COLORS = {
  income: "#3FB68B",
  expense: "#E5484D",
  balance: "#4A6FD1",
  /** Assigned in this order; checked for colour-blind separation */
  categories: ["#CC9E4A", "#4A6FD1", "#A8577F", "#8A8F3A", "#9A7BD0"],
  /** Every category after the first five. Ivory at 40% over the card colour. */
  other: "#757173",
  card: "#1F1F2B",
} as const;

const AXIS_TEXT = "#ABA4A1"; // ivory at 65% over the card colour
const GRID_LINE = "rgba(247, 235, 224, 0.12)";

export const CHART_GRID = {
  strokeDasharray: "3 3",
  vertical: false,
  stroke: GRID_LINE,
} as const;

export const CHART_AXIS = {
  fontSize: 13,
  tickLine: false,
  axisLine: false,
  tick: { fill: AXIS_TEXT },
  width: 56,
} as const;

export const CHART_TOOLTIP = {
  isAnimationActive: false,
  contentStyle: {
    backgroundColor: "#171721",
    border: "1px solid rgba(247, 235, 224, 0.4)",
    borderRadius: 6,
  },
  labelStyle: { color: "#F7EBE0" },
  // Tooltip text stays ivory; the red series colour is too faint for text
  itemStyle: { color: "#F7EBE0" },
  cursor: { fill: "rgba(247, 235, 224, 0.06)", stroke: GRID_LINE },
} as const;
