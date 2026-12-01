import { AlertCircle } from "lucide-react";

/** Error message. Marked by an icon, since red is reserved for expenses. */
export default function Alert({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-input p-3 text-sm text-foreground"
    >
      <AlertCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
