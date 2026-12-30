"use client";

import { useEffect, type ReactNode } from "react";
import { MaskIcon } from "../MaskIcon";

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-[480px]",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="bunq-overlay-in fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      style={{ background: "var(--overlay)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`bunq-modal-in relative w-full ${maxWidth} max-h-[92dvh] overflow-y-auto rounded-t-[28px] border p-6 sm:rounded-[28px] sm:p-7`}
        style={{ background: "var(--surface-solid)", borderColor: "var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-[22px] leading-[27px] font-bold tracking-[-0.44px]" style={{ color: "var(--text)" }}>
              {title}
            </h2>
            {subtitle && (
              <p className="text-[14px] leading-[19px]" style={{ color: "var(--text-muted)" }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="grid size-9 shrink-0 place-items-center rounded-full border transition-colors hover:opacity-80"
            style={{ borderColor: "var(--border)" }}
          >
            <MaskIcon name="close" color="var(--text)" size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Styled text field used inside modals. */
export function ModalField({
  label,
  id,
  ...props
}: { label: string; id: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label htmlFor={id} className="flex flex-col gap-2">
      <span className="text-[13px] font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </span>
      <input
        id={id}
        className="h-12 rounded-2xl border px-4 text-[16px] outline-none transition-colors focus:border-[var(--border-strong)]"
        style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}
        {...props}
      />
    </label>
  );
}
