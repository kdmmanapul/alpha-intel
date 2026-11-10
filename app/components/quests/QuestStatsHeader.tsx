"use client";

import { useEffect, useRef } from "react";
import TickingNumber from "./ticket/TickingNumber";
import { useTicketStack } from "./ticket/TicketStackProvider";

function Field({
  value,
  label,
  emphasis = false,
}: {
  value: React.ReactNode;
  label: string;
  emphasis?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p
        className={`ticket-data text-[26px] font-semibold leading-none sm:text-[30px] ${
          emphasis ? "text-[var(--ticket-value)]" : "text-[var(--ticket-ink)]"
        }`}
      >
        {value}
      </p>
      <p className="ticket-label mt-1.5 truncate">{label}</p>
    </div>
  );
}

/**
 * The head of the ledger, printed like the top of a ticket: an issuing line, a
 * rule, then the four figures that matter. The ticket count doubles as the
 * landing target for a torn stub.
 */
export default function QuestStatsHeader({
  balance,
  lifetime,
  streak,
  longestStreak,
  completedToday,
  totalToday,
  ticketCount,
}: {
  balance: number;
  lifetime: number;
  streak: number;
  longestStreak: number;
  completedToday: number;
  totalToday: number;
  ticketCount?: number;
}) {
  const { registerTarget } = useTicketStack();
  const stackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    registerTarget(stackRef.current);
    return () => registerTarget(null);
  }, [registerTarget]);

  return (
    <section className="mb-6 rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)]">
      <div className="flex items-center justify-between gap-3 px-4 pt-3.5 sm:px-5">
        <span className="ticket-eyebrow">Quest ledger</span>
        <span className="ticket-label">
          Lifetime{" "}
          <span className="ticket-data text-[var(--ticket-ink-soft)]">
            {lifetime.toLocaleString()}
          </span>
        </span>
      </div>

      <div
        className="mx-4 my-3 h-px sm:mx-5"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--ticket-rule) 0 5px, transparent 5px 10px)",
          backgroundSize: "10px 1px",
        }}
        aria-hidden="true"
      />

      <div className="grid grid-cols-2 gap-4 px-4 pb-4 sm:grid-cols-4 sm:px-5 sm:pb-5">
        <Field
          emphasis
          value={<TickingNumber value={balance} />}
          label="Points to spend"
        />
        <Field
          value={`${streak}d`}
          label={`Streak · best ${longestStreak}`}
        />
        <Field value={`${completedToday}/${totalToday}`} label="Done today" />
        <div ref={stackRef}>
          <Field
            value={<TickingNumber value={ticketCount ?? 0} />}
            label="Raffle tickets"
          />
        </div>
      </div>
    </section>
  );
}
