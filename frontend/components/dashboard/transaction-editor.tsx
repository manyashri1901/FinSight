"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import Sheet from "@/components/shared/sheet";
import TransactionForm from "@/components/dashboard/transaction-form";
import { useTransactions } from "@/hooks/use-transactions";
import type { Transaction, TransactionCreatePayload } from "@/types/transaction";

interface TransactionEditor {
  /** The demo account can look but not change anything */
  readOnly: boolean;
  openCreate: () => void;
  openEdit: (transaction: Transaction) => void;
}

const EditorContext = createContext<TransactionEditor | null>(null);

export function useTransactionEditor(): TransactionEditor {
  const editor = useContext(EditorContext);
  if (!editor) throw new Error("useTransactionEditor needs a TransactionEditorProvider");
  return editor;
}

/**
 * Owns the add/edit sheet, so any page can open it: the buttons in the page
 * header, the floating + on a phone and the rows of the transaction list.
 */
export function TransactionEditorProvider({
  readOnly,
  children,
}: {
  readOnly: boolean;
  children: React.ReactNode;
}) {
  const { addTransaction, updateTransaction, deleteTransaction } = useTransactions();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setEditing(null);
  }, []);

  const value = useMemo<TransactionEditor>(
    () => ({
      readOnly,
      openCreate: () => {
        if (readOnly) return;
        setEditing(null);
        setOpen(true);
      },
      openEdit: (transaction) => {
        if (readOnly) return;
        setEditing(transaction);
        setOpen(true);
      },
    }),
    [readOnly]
  );

  const handleSubmit = async (payload: TransactionCreatePayload) => {
    if (editing) {
      await updateTransaction(editing.id, payload);
    } else {
      await addTransaction(payload);
    }
    close();
  };

  return (
    <EditorContext.Provider value={value}>
      {children}

      <Sheet
        isOpen={open}
        onClose={close}
        label={editing ? "Edit transaction" : "Add transaction"}
      >
        {/* Keyed, so opening another transaction starts a fresh form */}
        <TransactionForm
          key={editing?.id ?? "new"}
          initial={editing}
          onSubmit={handleSubmit}
          onCancel={close}
          onDelete={
            editing
              ? async () => {
                  await deleteTransaction(editing.id);
                  close();
                }
              : undefined
          }
        />
      </Sheet>
    </EditorContext.Provider>
  );
}
