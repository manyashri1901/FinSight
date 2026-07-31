import { api } from "./api";
import type {
  Transaction,
  TransactionCreatePayload,
  TransactionUpdatePayload,
} from "@/types/transaction";

export const transactionService = {
  list: () => api.get<Transaction[]>("/transactions"),

  get: (id: number) => api.get<Transaction>(`/transactions/${id}`),

  create: (payload: TransactionCreatePayload) =>
    api.post<Transaction>("/transactions", payload),

  update: (id: number, payload: TransactionUpdatePayload) =>
    api.put<Transaction>(`/transactions/${id}`, payload),

  remove: (id: number) => api.delete<void>(`/transactions/${id}`),
};
