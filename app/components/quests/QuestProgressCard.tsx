import type { StreakMilestone } from "@/lib/types/dailyQuest";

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
      {active.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#9CA3AF]">Streak rewards:</span>
          {active.map((milestone) => (
            <span
              key={milestone.id}
              className={`rounded px-2 py-1 text-xs font-semibold ${
                currentStreak >= milestone.days
                  ? "bg-[#A2FE00]/15 text-[#A2FE00]"
                  : milestone.id === upcoming?.id
                    ? "border border-[#A2FE00]/30 text-[#D1D5DB]"
                    : "bg-white/5 text-[#9CA3AF]"
              }`}
            >
              {milestone.days} days · +{milestone.bonus_points}
            </span>
          ))}
        </div>
      )}
      {upcoming && (
        <p className="mt-3 text-xs text-[#9CA3AF]">
          Next streak reward: {upcoming.bonus_points} points at {upcoming.days}{" "}
          days.
        </p>
      )}
    </section>
  );
}
