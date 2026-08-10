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
      <h2
        className="mb-3 text-lg font-bold text-white"
        style={{ fontFamily: "var(--font-space-grotesk)" }}
      >
        Your redemptions
      </h2>
      <div className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A]">
        {redemptions.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-medium text-white">{item.reward?.title}</p>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                {item.point_cost} points /{" "}
                {new Date(item.requested_at).toLocaleString()}
              </p>
              {item.admin_note && (
                <p className="mt-2 text-xs text-[#D1D5DB]">{item.admin_note}</p>
              )}
              {["approved", "fulfilled"].includes(item.status) &&
                item.reward?.fulfillment_instructions && (
                  <p className="mt-2 rounded bg-white/5 p-2 text-xs leading-5 text-[#D1D5DB]">
                    {item.reward.fulfillment_instructions}
                  </p>
                )}
            </div>
            <div className="flex items-center gap-3">
              <QuestStatusBadge value={item.status} />
              {item.status === "pending" && (
                <button
                  onClick={() => onCancel(item)}
                  className="h-8 rounded border border-red-400/30 px-3 text-xs text-red-300 transition-colors hover:bg-red-400/10"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
