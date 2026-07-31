"use client";

import { createPortal } from "react-dom";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export default function Modal({
  isOpen,
  onClose,
  children,
}: ModalProps) {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">

      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#0d0d12]/95 backdrop-blur-xl p-6 shadow-2xl shadow-emerald-500/10">

        <button
          onClick={onClose}
          className="absolute right-4 top-3 text-slate-400 hover:text-slate-200 transition-colors"
        >
          ✕
        </button>

        {children}

      </div>

    </div>,
    document.body
  );
}