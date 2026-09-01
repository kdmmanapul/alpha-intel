import { FiUsers } from "react-icons/fi";
import type {
  LeaderboardEntry,
  LeaderboardPeriod,
} from "@/lib/types/dailyQuest";
import QuestEmptyState from "./QuestEmptyState";

const periods: Array<{ id: LeaderboardPeriod; label: string }> = [
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "all", label: "All-time" },
];

function Avatar({ entry }: { entry: LeaderboardEntry }) {
  if (entry.avatar_url) {
    return (
      <span
        className="h-9 w-9 shrink-0 rounded-full border border-white/10 bg-[#101210] bg-cover bg-center"
        style={{ backgroundImage: `url(${entry.avatar_url})` }}
        role="img"
        aria-label={entry.display_name}
      />
    );
  }
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#A2FE00]/10 text-sm font-bold text-[#A2FE00]">
      {entry.display_name.slice(0, 1).toUpperCase()}
    </span>
  );
}

function rankTone(rank: number) {
  if (rank === 1) return "text-[#FBBF24]";
  if (rank === 2) return "text-[#D1D5DB]";
  if (rank === 3) return "text-[#D97706]";
  return "text-[#6B7280]";
}

export default function LeaderboardTable({
  entries,
  ownRank,
  ownScore,
  signedIn,
  period,
  onPeriodChange,
}: {
  entries: LeaderboardEntry[];
  ownRank: number | null;
  ownScore: number;
  signedIn: boolean;
  period: LeaderboardPeriod;
  onPeriodChange: (period: LeaderboardPeriod) => void;
}) {
  const ownVisible = entries.some((entry) => entry.is_current_user);
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-space-grotesk text-lg font-bold text-white">
          Community leaderboard
        </h2>
        <div className="flex h-10 rounded-md border border-white/10 bg-black/20 p-1">
          {periods.map((item) => (
            <button
              key={item.id}
              onClick={() => onPeriodChange(item.id)}
              className={`min-w-20 rounded px-3 text-sm font-medium transition-colors ${
                period === item.id
                  ? "bg-[#A2FE00] text-[#090B09]"
                  : "text-[#9CA3AF] hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {signedIn && ownRank && (
        <div className="mb-4 flex items-center justify-between rounded-lg border border-[#A2FE00]/20 bg-[#A2FE00]/5 px-4 py-3 text-sm">
          <span className="font-semibold text-white">Your standing</span>
          <span className="font-bold text-[#A2FE00]">
            #{ownRank} · {ownScore} pts
          </span>
        </div>
      )}
      {entries.length ? (
        <div className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A]">
          {entries.map((entry) => (
            <div
              key={entry.user_id}
              className={`grid grid-cols-[44px_36px_1fr_auto] items-center gap-3 p-4 ${
                entry.is_current_user ? "bg-[#A2FE00]/5" : ""
              }`}
            >
              <span className={`font-bold ${rankTone(entry.rank)}`}>
                #{entry.rank}
              </span>
              <Avatar entry={entry} />
              <span className="truncate font-medium text-white">
                {entry.display_name}
                {entry.is_current_user && (
                  <span className="ml-2 rounded bg-[#A2FE00]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#A2FE00]">
                    You
                  </span>
                )}
              </span>
              <span className="font-bold text-[#A2FE00]">
                {entry.score} pts
              </span>
            </div>
          ))}
          {signedIn && ownRank && !ownVisible && (
            <div className="grid grid-cols-[44px_36px_1fr_auto] items-center gap-3 bg-[#A2FE00]/5 p-4">
              <span className="font-bold text-[#6B7280]">#{ownRank}</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#A2FE00]/10 text-sm font-bold text-[#A2FE00]">
                ★
              </span>
              <span className="font-medium text-white">
                You
                <span className="ml-2 text-xs text-[#9CA3AF]">
                  outside the top {entries.length}
                </span>
              </span>
              <span className="font-bold text-[#A2FE00]">{ownScore} pts</span>
            </div>
          )}
        </div>
      ) : (
        <QuestEmptyState
          title="No rankings yet"
          detail="Complete quests to appear on the leaderboard."
          icon={FiUsers}
        />
      )}
    </section>
  );
}
