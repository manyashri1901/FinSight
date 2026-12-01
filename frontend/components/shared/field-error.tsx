import { AlertCircle } from "lucide-react";

/** A message under one field. Renders nothing when there's no error. */
export default function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm text-foreground">
      <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </p>
  );
}
