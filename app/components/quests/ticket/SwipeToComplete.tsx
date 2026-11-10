"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowRight, FiCheck } from "react-icons/fi";

/**
 * Drag-to-confirm, sized for a thumb.
 *
 * This ships inside Capacitor shells, so the primary action wants to be a
 * gesture rather than a small tap target. It stays a real button underneath:
 * keyboard and assistive tech activate it without dragging, and reduced-motion
 * users get a plain button.
 */
export default function SwipeToComplete({
  label,
  busy,
  disabled,
  disabledReason,
  onComplete,
}: {
  label: string;
  busy?: boolean;
  disabled?: boolean;
  /** Shown in place of the label when disabled, so the control explains itself. */
  disabledReason?: string;
  onComplete: () => void;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [armed, setArmed] = useState(false);
  const reduceMotion = useReducedMotion();

  const fire = () => {
    if (disabled || busy) return;
    setArmed(true);
    onComplete();
  };

  if (reduceMotion) {
    return (
      <button
        type="button"
        onClick={fire}
        disabled={disabled || busy}
        className="ticket-display h-11 w-full rounded-[6px] bg-[var(--ticket-value)] text-[16px] font-semibold text-[#0D0F0A] disabled:bg-[var(--ticket-stock-sunken)] disabled:text-[var(--ticket-ink-faint)] disabled:ring-1 disabled:ring-inset disabled:ring-[var(--ticket-rule)]"
      >
        {busy ? "Working…" : disabled && disabledReason ? disabledReason : label}
      </button>
    );
  }

  return (
    <div
      ref={trackRef}
      className={`relative h-11 w-full select-none overflow-hidden rounded-[6px] border bg-[var(--ticket-stock-sunken)] transition-colors ${
        disabled
          ? "border-dashed border-[var(--ticket-rule)]"
          : "border-[var(--ticket-rule)]"
      }`}
    >
      <span
        className={`ticket-label pointer-events-none absolute inset-0 flex items-center justify-center !text-[13px] ${
          disabled ? "!text-[var(--ticket-ink-faint)]" : "!text-[var(--ticket-ink-soft)]"
        }`}
      >
        {busy
          ? "Working…"
          : armed
            ? "Done"
            : disabled && disabledReason
              ? disabledReason
              : label}
      </span>
      <motion.button
        type="button"
        aria-label={label}
        disabled={disabled || busy}
        drag={disabled || busy ? false : "x"}
        dragSnapToOrigin
        dragConstraints={trackRef}
        dragElastic={0.04}
        onDragEnd={(_event, info) => {
          const track = trackRef.current?.offsetWidth ?? 0;
          // Two thirds of the track is a deliberate gesture, not a stray swipe.
          if (info.offset.x > track * 0.62) fire();
        }}
        onClick={fire}
        whileTap={{ scale: 0.96 }}
        className={`absolute left-0 top-0 flex h-full w-12 items-center justify-center rounded-[6px] transition-colors ${
          disabled
            ? "cursor-not-allowed bg-[var(--ticket-rule)] text-[var(--ticket-ink-faint)]"
            : "cursor-grab bg-[var(--ticket-value)] text-[#0D0F0A] active:cursor-grabbing"
        }`}
      >
        {armed ? <FiCheck size={18} /> : <FiArrowRight size={18} />}
      </motion.button>
    </div>
  );
}
