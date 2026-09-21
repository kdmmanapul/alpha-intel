"use client";

import type { ReactNode } from "react";

type Tone = "neutral" | "value" | "warn" | "void";

const TONES: Record<Tone, string> = {
  neutral: "border-[var(--ticket-rule)] text-[var(--ticket-ink-soft)]",
  value: "border-[var(--ticket-edge-strong)] text-[var(--ticket-value)]",
  warn: "border-[rgba(251,191,36,0.35)] text-[#FBBF24]",
  void: "border-[rgba(248,113,113,0.35)] text-[var(--ticket-void)]",
};

/** A small printed label on a stub. Says one thing; never decorates. */
export default function TicketChip({
  tone = "neutral",
  icon,
  children,
}: {
  tone?: Tone;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <span
      className={`ticket-label inline-flex items-center gap-1.5 rounded-[3px] border px-2 py-1 !text-[12px] ${TONES[tone]}`}
    >
      {icon}
      {children}
    </span>
  );
}
