export interface MonthlySummary {
  month: string; // "YYYY-MM"
  income: number;
  expense: number;
  net: number;
  cumulative_balance: number;
}

export interface CategoryTotal {
  category: string;
  amount: number;
}
