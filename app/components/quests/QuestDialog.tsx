"use client";

import { FiX } from "react-icons/fi";

/** A dialog printed on the same card stock as the stubs. */
export default function QuestDialog({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md rounded-t-[14px] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-5 shadow-2xl sm:rounded-[var(--ticket-radius)]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="ticket-display text-[21px] font-semibold leading-tight text-[var(--ticket-ink)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="-mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] text-[var(--ticket-ink-faint)] transition-colors hover:text-[var(--ticket-ink)]"
          >
            <FiX aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
