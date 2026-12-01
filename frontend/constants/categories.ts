import type { TransactionType } from "@/types/transaction";

/**
 * The categories offered in the transaction form. The demo data in
 * backend/app/services/demo_service.py uses names from these lists.
 */
export const CATEGORIES: Record<TransactionType, readonly string[]> = {
  expense: [
    "Rent",
    "Groceries",
    "Food delivery",
    "Dining out",
    "Transport",
    "Utilities",
    "Subscriptions",
    "Shopping",
    "Health",
    "Entertainment",
    "Education",
    "Other",
  ],
  income: ["Salary", "Freelance", "Interest", "Other income"],
};
