"use client";

import { useId, useState } from "react";
import type { FieldErrors } from "@/lib/validation-errors";

/** The error messages shown under a form's fields. */
export function useFieldErrors() {
  const prefix = useId();
  const [errors, setErrors] = useState<FieldErrors>({});
  const errorId = (field: string) => `${prefix}-${field}-error`;

  return {
    setErrors,

    /** Call when the user changes a field. */
    clear: (field: string) =>
      setErrors((current) => {
        if (!current[field]) return current;
        const rest = { ...current };
        delete rest[field];
        return rest;
      }),

    /** Spread onto the input: marks it invalid and links it to its message. */
    inputProps: (field: string) =>
      errors[field]
        ? { "aria-invalid": true, "aria-describedby": errorId(field) }
        : {},

    /** Spread onto <FieldError>. */
    messageProps: (field: string) => ({ id: errorId(field), message: errors[field] }),
  };
}
