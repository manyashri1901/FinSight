"use client";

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">

      <div className="relative w-full max-w-md rounded-xl bg-white p-6">

        <button
          onClick={onClose}
          className="absolute right-4 top-3 text-gray-500"
        >
          ✕
        </button>

        {children}

      </div>

    </div>
  );
}