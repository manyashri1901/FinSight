"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** Names the dialog for screen readers */
  label: string;
  children: React.ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * A panel over the page: it slides up from the bottom on a phone and sits
 * centred on larger screens. Closes with the X, the backdrop or Escape.
 */
export default function Sheet({ isOpen, onClose, label, children }: SheetProps) {
  const panel = useRef<HTMLDivElement>(null);
  // Kept in a ref so that a new onClose function doesn't restart the effect
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const pageOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus the field marked data-autofocus, or else the panel itself
    const target =
      panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current;
    target?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close.current();
        return;
      }
      if (event.key !== "Tab" || !panel.current) return;

      // Keep Tab inside the sheet
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = pageOverflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-black/75"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className="sheet-panel absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-lg border border-b-0 border-border bg-card px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] outline-none md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:w-full md:max-w-md md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-lg md:border md:p-5"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
        >
          <X size={20} aria-hidden />
        </button>

        {children}
      </div>
    </div>,
    document.body
  );
}
