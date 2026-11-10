"use client";

import { FiGift } from "react-icons/fi";
import type { QuestReward } from "@/lib/types/dailyQuest";
import { hapticLight } from "@/lib/native/haptics";
import TicketChip from "./ticket/TicketChip";

/**
 * A reward is a stub you spend rather than earn, so the counterfoil carries the
 * cost instead of the payout and the perforation sits under the image.
 */
export default function RewardCard({
  reward,
  signedIn,
  balance,
  onRedeem,
}: {
  reward: QuestReward;
  signedIn: boolean;
  balance: number;
  onRedeem: (reward: QuestReward) => void;
}) {
  const outOfStock = reward.stock_quantity === 0;
  const short = signedIn && balance < reward.point_cost;
  const disabled = !signedIn || short || outOfStock;

  const label = !signedIn
    ? "Sign in to redeem"
    : outOfStock
      ? "All claimed"
      : short
        ? `${(reward.point_cost - balance).toLocaleString()} more points`
        : "Redeem";

  return (
    <article
      className="ticket-stub !grid-cols-1 overflow-hidden"
      data-state={outOfStock ? "locked" : "open"}
      data-actionable={disabled ? "false" : "true"}
    >
      {reward.image_url && (
        <div
          className={`h-32 bg-[var(--ticket-stock-sunken)] bg-cover bg-center ${
            outOfStock ? "opacity-40 grayscale" : ""
          }`}
          style={{ backgroundImage: `url(${reward.image_url})` }}
          role="img"
          aria-label={reward.title}
        />
      )}

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h2 className="ticket-display text-[19px] font-semibold leading-tight text-[var(--ticket-ink)]">
            {reward.title}
          </h2>
          <span className="ticket-data shrink-0 text-[16px] font-semibold text-[var(--ticket-value)]">
            {reward.point_cost.toLocaleString()}
          </span>
        </div>

        <p className="ticket-body flex-1 text-[13px] leading-relaxed text-[var(--ticket-ink-soft)]">
          {reward.description}
        </p>

        <div className="mt-3">
          <TicketChip tone={outOfStock ? "void" : "neutral"}>
            {reward.stock_quantity === null
              ? "Unlimited"
              : outOfStock
                ? "Out of stock"
                : `${reward.stock_quantity} left`}
          </TicketChip>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            hapticLight();
            onRedeem(reward);
          }}
          className="ticket-display mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--ticket-value)] text-[16px] font-semibold text-[#0D0F0A] transition-opacity disabled:opacity-35"
        >
          <FiGift aria-hidden="true" />
          {label}
        </button>
      </div>
    </article>
  );
}
