"use client";

import type { RewardRedemption } from "@/lib/types/dailyQuest";
import QuestStatusBadge from "./QuestStatusBadge";

export default function RedemptionList({
  redemptions,
  onCancel,
}: {
  redemptions: RewardRedemption[];
  onCancel: (redemption: RewardRedemption) => void;
}) {
  return (
    <section className="mt-8">
      <h2 className="ticket-eyebrow mb-3">Your redemptions</h2>
      <div className="overflow-hidden rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)]">
        <ul className="divide-y divide-[var(--ticket-rule)]">
          {redemptions.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0">
                <p className="ticket-body text-[14px] font-medium text-[var(--ticket-ink)]">
                  {item.reward?.title}
                </p>
                <p className="ticket-data mt-0.5 text-[11px] text-[var(--ticket-ink-faint)]">
                  {item.point_cost.toLocaleString()} pts ·{" "}
                  {new Date(item.requested_at).toLocaleString()}
                </p>
                {item.admin_note && (
                  <p className="ticket-body mt-2 text-[12px] text-[var(--ticket-ink-soft)]">
                    {item.admin_note}
                  </p>
                )}
                {["approved", "fulfilled"].includes(item.status) &&
                  item.reward?.fulfillment_instructions && (
                    <p className="ticket-body mt-2 rounded-[5px] border border-[var(--ticket-edge)] bg-[var(--ticket-value-dim)] p-2.5 text-[12px] leading-5 text-[var(--ticket-ink-soft)]">
                      {item.reward.fulfillment_instructions}
                    </p>
                  )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <QuestStatusBadge value={item.status} />
                {item.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => onCancel(item)}
                    className="ticket-data h-8 rounded-[4px] border border-[rgba(248,113,113,0.35)] px-3 text-[11px] uppercase tracking-[0.1em] text-[var(--ticket-void)] transition-colors hover:bg-[rgba(248,113,113,0.08)]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
