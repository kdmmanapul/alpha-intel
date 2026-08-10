import type { StreakMilestone } from "@/lib/types/dailyQuest";

export default function QuestProgressCard({
  progress,
  upcomingMilestone,
}: {
  progress: number;
  upcomingMilestone: StreakMilestone | undefined;
}) {
  return (
    <section className="mb-5 rounded-lg border border-white/10 bg-[#1A1C1A] p-5">
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="font-semibold text-white">Daily progress</span>
        <span className="font-bold text-[#A2FE00]">{progress}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded bg-white/10">
        <div
          className="h-full bg-[#A2FE00] transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
      {upcomingMilestone && (
        <p className="mt-3 text-xs text-[#9CA3AF]">
          Next streak reward: {upcomingMilestone.bonus_points} points at{" "}
          {upcomingMilestone.days} days.
        </p>
      )}
    </section>
  );
}
