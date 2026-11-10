"use client";

import type { IconType } from "react-icons";

export interface QuestTab<T extends string> {
  id: T;
  label: string;
  icon: IconType;
}

/**
 * Five tabs have to fit a 375px screen, so the labels are set in the condensed
 * face at sentence case rather than tracked-out uppercase — same width budget,
 * far more readable. The active tab is marked by a rule under it, which cannot
 * collide with the container's own edges the way a filled pill does.
 */
export default function QuestTabBar<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: Array<QuestTab<T>>;
  active: T;
  onChange: (tab: T) => void;
}) {
  return (
    <div
      role="tablist"
      className="flex border-b border-[var(--ticket-rule)]"
    >
      {tabs.map((tab) => {
        const selected = active === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={`-mb-px flex min-w-0 flex-1 items-center justify-center gap-1.5 border-b-2 py-3 transition-colors ${
              selected
                ? "border-[var(--ticket-value)] text-[var(--ticket-value)]"
                : "border-transparent text-[var(--ticket-ink-faint)] hover:text-[var(--ticket-ink-soft)]"
            }`}
          >
            {/* Five labels plus icons overflow a 375px screen, so the icon is a
                large-screen affordance and the label always wins. */}
            <tab.icon aria-hidden="true" className="hidden shrink-0 text-[15px] sm:block" />
            <span
              className="ticket-label truncate !text-[15px] sm:!text-[14px]"
              style={{ color: "inherit" }}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
