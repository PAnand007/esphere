"use client";

import React, { useEffect, useId, useRef } from "react";
import { XMarkIcon } from "@/components/Icons";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/** Accessible modal dialog with Escape-key dismissal and focus return. */
export function Modal({
  open,
  onClose,
  title,
  maxWidthClass = "max-w-md",
  children,
}: ModalProps) {
  const titleId = useId();
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="erp-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`erp-modal ${maxWidthClass}`}
      >
        <div className="p-4 border-b border-line flex items-center justify-between bg-surface-muted">
          <h2 id={titleId} className="text-sm font-bold text-ink">
            {title}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="text-ink-muted hover:text-ink p-1 rounded-sm cursor-pointer"
            aria-label={`Close ${title}`}
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
