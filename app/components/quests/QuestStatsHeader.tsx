import { FiAward, FiCheck, FiStar, FiTrendingUp } from "react-icons/fi";
import type { IconType } from "react-icons";

function StatCard({
  icon: Icon,
  tone,
  value,
  label,
}: {
  icon: IconType;
  tone: string;
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#1A1C1A] p-4 transition-colors hover:border-[#A2FE00]/30">
      <span
        className={`mb-3 flex h-8 w-8 items-center justify-center rounded-md bg-black/30 ${tone}`}
      >
        <Icon />
      </span>
      <p className="font-space-grotesk text-2xl font-bold text-white">
        {value}
      </p>
      <p className="mt-1 text-xs text-[#9CA3AF]">{label}</p>
    </div>
  );
}

export default function QuestStatsHeader({
  balance,
  lifetime,
  streak,
  longestStreak,
  completedToday,
  totalToday,
}: {
  balance: number;
  lifetime: number;
  streak: number;
  longestStreak: number;
  completedToday: number;
  totalToday: number;
}) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard
        icon={FiAward}
        tone="text-[#A2FE00]"
        value={String(balance)}
        label="Spendable points"
      />
      <StatCard
        icon={FiTrendingUp}
        tone="text-[#60A5FA]"
        value={String(lifetime)}
        label="Lifetime earned"
      />
      <StatCard
        icon={FiStar}
        tone="text-[#FBBF24]"
        value={`${streak} day${streak === 1 ? "" : "s"}`}
        label={`Current streak · best ${longestStreak}`}
      />
      <StatCard
        icon={FiCheck}
        tone="text-[#C084FC]"
        value={`${completedToday}/${totalToday}`}
        label="Today complete"
      />
    </div>
  );
}
