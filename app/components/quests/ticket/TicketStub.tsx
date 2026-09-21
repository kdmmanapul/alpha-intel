"use client";

import type { ReactNode } from "react";

export type StubState = "open" | "pending" | "earned" | "locked" | "void";

/**
 * A single order-ticket stub: a face that says what to do, and a counterfoil
 * carrying what it pays, split by a perforation.
 *
 * The stub is the one shape shared by quests and giveaways, which is what makes
 * the two read as a single system rather than two features in a nav bar.
 */
export default function TicketStub({
  state = "open",
  actionable = false,
  eyebrow,
  title,
  children,
  value,
  valueUnit,
  footer,
}: {
  state?: StubState;
  actionable?: boolean;
  eyebrow?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  value: ReactNode;
  valueUnit: string;
  footer?: ReactNode;
}) {
  const earned = state === "earned";
  return (
    <article
      className="ticket-stub"
      data-state={state}
      data-actionable={actionable ? "true" : "false"}
    >
      <div className="min-w-0 p-4">
        {eyebrow ? <div className="ticket-eyebrow mb-2">{eyebrow}</div> : null}
        <h3 className="ticket-display text-[19px] font-semibold leading-tight text-[var(--ticket-ink)] sm:text-[21px]">
          {title}
        </h3>
        {children ? (
          <div className="ticket-body mt-1.5 text-[13px] leading-[1.5] text-[var(--ticket-ink-soft)]">
            {children}
          </div>
        ) : null}
        {footer ? <div className="mt-3">{footer}</div> : null}
      </div>

      <div className="ticket-counterfoil">
        <span className="ticket-perforation" aria-hidden="true" />
        <span
          className={`ticket-data text-[20px] font-semibold leading-none ${
            earned ? "text-[var(--ticket-value)]" : "text-[var(--ticket-ink)]"
          }`}
        >
          {value}
        </span>
        <span className="ticket-label mt-1 !text-[11px]">{valueUnit}</span>
      </div>
    </article>
  );
}
