/**
 * Turns the API's 422 response (a list of Pydantic errors) into sentences
 * people can read. The server's own wording is never shown.
 */

/** Messages keyed by the API's field name, e.g. "transaction_date". */
export type FieldErrors = Record<string, string>;

export interface ValidationProblem {
  fieldErrors: FieldErrors;
  /** Every message in one string, for places without per-field display. */
  message: string;
}

const LABELS: Record<string, string> = {
  title: "Title",
  amount: "Amount",
  type: "Type",
  category: "Category",
  transaction_date: "Date",
  description: "Description",
  username: "Name",
  email: "Email",
  password: "Password",
  new_password: "New password",
  code: "Reset code",
};

const UNREADABLE = "Something in the form wasn't accepted. Please check it and try again.";

interface ApiValidationError {
  type?: string;
  loc?: unknown[];
  msg?: string;
  ctx?: Record<string, unknown>;
}

function describe(error: ApiValidationError, field: string, label: string): string {
  const { type = "", ctx = {} } = error;

  if (type.startsWith("date_")) return "Enter a valid date.";

  switch (type) {
    case "missing":
      return `${label} is required.`;
    case "string_too_short":
      return `${label} must be at least ${ctx.min_length} characters.`;
    case "string_too_long":
      return `${label} must be at most ${ctx.max_length} characters.`;
    case "greater_than":
      return `${label} must be greater than ${ctx.gt}.`;
    case "decimal_max_places":
      return `${label} can have at most ${ctx.decimal_places} decimal places.`;
    case "decimal_whole_digits":
      return `${label} can have at most ${ctx.whole_digits} digits before the decimal point.`;
    case "decimal_max_digits":
      return `${label} can have at most ${ctx.max_digits} digits.`;
    case "decimal_parsing":
    case "decimal_type":
    case "finite_number":
      return `${label} must be a valid number.`;
    case "enum":
      return `Choose a valid ${label.toLowerCase()}.`;
    case "string_pattern_mismatch":
      return field === "code"
        ? "Reset code must be 6 digits."
        : `${label} isn't in the expected format.`;
    case "value_error":
      if (field === "email") return "Enter a valid email address.";
      if (error.msg?.endsWith("cannot be null")) return `${label} is required.`;
      return `${label} isn't valid.`;
    default:
      return `${label} isn't valid.`;
  }
}

/** Returns null when `detail` isn't a validation error list. */
export function parseValidationDetail(detail: unknown): ValidationProblem | null {
  if (!Array.isArray(detail)) return null;

  const fieldErrors: FieldErrors = {};
  let hasUnreadable = false;

  for (const error of detail as ApiValidationError[]) {
    // loc is ["body", "<field>", ...]
    const field = String(error?.loc?.[1] ?? "");
    if (!Object.hasOwn(LABELS, field)) {
      hasUnreadable = true;
    } else {
      // The first problem with a field is enough
      fieldErrors[field] ??= describe(error, field, LABELS[field]);
    }
  }

  const messages = Object.values(fieldErrors);
  if (hasUnreadable || messages.length === 0) messages.push(UNREADABLE);

  return { fieldErrors, message: messages.join(" ") };
}

/**
 * Divides a failed submission between the fields a form displays and a
 * general message for everything else.
 */
export function splitFormError(
  error: unknown,
  shownFields: readonly string[]
): { fieldErrors: FieldErrors; general: string } {
  const fromApi =
    error && typeof error === "object" && "fieldErrors" in error
      ? (error.fieldErrors as FieldErrors)
      : {};

  const fieldErrors: FieldErrors = {};
  const elsewhere: string[] = [];
  for (const [field, message] of Object.entries(fromApi)) {
    if (shownFields.includes(field)) fieldErrors[field] = message;
    else elsewhere.push(message);
  }

  if (Object.keys(fromApi).length > 0) {
    return { fieldErrors, general: elsewhere.join(" ") };
  }

  return {
    fieldErrors,
    general:
      error instanceof Error ? error.message : "Something went wrong. Please try again.",
  };
}
