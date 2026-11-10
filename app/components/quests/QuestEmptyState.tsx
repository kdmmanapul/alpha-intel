import type { IconType } from "react-icons";
import { FiCalendar } from "react-icons/fi";

/** An unprinted stub: the shape is there, nothing has been issued onto it yet. */
export default function QuestEmptyState({
  title,
  detail,
  icon: Icon = FiCalendar,
}: {
  title: string;
  detail?: string;
  icon?: IconType;
}) {
  return (
    <div className="col-span-full flex min-h-52 flex-col items-center justify-center rounded-[var(--ticket-radius)] border border-dashed border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)]/40 p-8 text-center">
      <Icon className="mb-4 text-[28px] text-[var(--ticket-ink-faint)]" aria-hidden="true" />
      <h2 className="ticket-display text-[19px] font-semibold text-[var(--ticket-ink)]">
        {title}
      </h2>
      {detail && (
        <p className="ticket-body mt-2 max-w-sm text-[13px] text-[var(--ticket-ink-faint)]">
          {detail}
        </p>
      )}
    </div>
  );
}
