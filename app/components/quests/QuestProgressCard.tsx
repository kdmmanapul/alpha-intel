import type { StreakMilestone } from "@/lib/types/dailyQuest";

/**
 * A punch card. Each milestone is a hole; reaching it punches the hole out.
 * The metaphor is the ticket's own — a card you get punched as you go — rather
 * than a progress bar borrowed from somewhere else.
 */
export default function QuestProgressCard({
  progress,
  currentStreak,
  milestones,
}: {
  progress: number;
  currentStreak: number;
  milestones: StreakMilestone[];
}) {
  const active = milestones.filter((milestone) => milestone.is_active);
  const upcoming = active.find((milestone) => milestone.days > currentStreak);

  return (
    <section className="mb-5 rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-4 sm:p-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <span className="ticket-eyebrow">Today&apos;s card</span>
        <span className="ticket-data text-[13px] font-semibold text-[var(--ticket-value)]">
          {progress}%
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--ticket-stock-sunken)]">
        <div
          className="h-full bg-[var(--ticket-value)] transition-[width] duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {active.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {active.map((milestone) => {
            const punched = currentStreak >= milestone.days;
            const next = milestone.id === upcoming?.id;
            return (
              <li
                key={milestone.id}
                className={`ticket-data flex items-center gap-2 rounded-[4px] border px-2 py-1.5 text-[11px] ${
                  punched
                    ? "border-[var(--ticket-edge-strong)] text-[var(--ticket-value)]"
                    : next
                      ? "border-[var(--ticket-edge)] text-[var(--ticket-ink)]"
                      : "border-[var(--ticket-rule)] text-[var(--ticket-ink-faint)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    punched
                      ? "bg-[var(--ticket-value)]"
                      : "bg-[var(--ticket-stock-sunken)] ring-1 ring-inset ring-[var(--ticket-rule)]"
                  }`}
                />
                {milestone.days}d · +{milestone.bonus_points}
              </li>
            );
          })}
        </ul>
      )}

      {upcoming && (
        <p className="ticket-body mt-3 text-[12px] text-[var(--ticket-ink-faint)]">
          {upcoming.days - currentStreak} more day
          {upcoming.days - currentStreak === 1 ? "" : "s"} punches{" "}
          <span className="text-[var(--ticket-ink-soft)]">
            +{upcoming.bonus_points}
          </span>
          .
        </p>
      )}
    </section>
  );
}
