import { FiGift } from "react-icons/fi";
import type { QuestReward } from "@/lib/types/dailyQuest";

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
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A] transition-colors hover:border-[#A2FE00]/30">
      {reward.image_url && (
        <div
          className={`h-36 bg-[#101210] bg-cover bg-center ${outOfStock ? "opacity-40 grayscale" : ""}`}
          style={{ backgroundImage: `url(${reward.image_url})` }}
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2
            className="font-bold text-white"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            {reward.title}
          </h2>
          <span className="shrink-0 rounded bg-[#A2FE00]/10 px-2 py-1 text-xs font-bold text-[#A2FE00]">
            {reward.point_cost} pts
          </span>
        </div>
        <p className="text-sm leading-6 text-[#9CA3AF]">{reward.description}</p>
        <p
          className={`mt-3 text-xs ${outOfStock ? "font-semibold text-red-300" : "text-[#6B7280]"}`}
        >
          {reward.stock_quantity === null
            ? "Unlimited availability"
            : outOfStock
              ? "Out of stock"
              : `${reward.stock_quantity} remaining`}
        </p>
        <button
          disabled={disabled}
          onClick={() => onRedeem(reward)}
          className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#A2FE00] text-sm font-semibold text-[#090B09] transition-opacity disabled:opacity-40"
        >
          <FiGift />
          {!signedIn
            ? "Sign in to redeem"
            : short
              ? "Not enough points"
              : outOfStock
                ? "Out of stock"
                : "Redeem"}
        </button>
      </div>
    </article>
  );
}
