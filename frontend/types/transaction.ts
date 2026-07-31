export type TransactionType = "income" | "expense";

export interface Transaction {
  id: number;
  user_id: number;
  title: string;
  amount: string;
  category: string;
  type: TransactionType;
  transaction_date: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface TransactionCreatePayload {
  title: string;
  amount: number;
  category: string;
  type: TransactionType;
  transaction_date: string;
  description?: string | null;
}

export type TransactionUpdatePayload = Partial<TransactionCreatePayload>;
