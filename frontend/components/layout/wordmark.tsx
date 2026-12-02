import Link from "next/link";

/** The F mark, drawn as a path so it needs no image file. */
export function Mark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="6" className="fill-card" />
      <path d="M10 7h13v4.5h-8.5v3.6H21v4.4h-6.5V25H10z" className="fill-primary" />
    </svg>
  );
}

export default function Wordmark({ showText = true }: { showText?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="FinSight home"
      className="flex min-h-11 items-center gap-2.5 text-lg font-semibold tracking-tight"
    >
      <Mark />
      {showText && <span>FinSight</span>}
    </Link>
  );
}
