import { FiUsers } from "react-icons/fi";
import type {
  LeaderboardEntry,
  LeaderboardPeriod,
} from "@/lib/types/dailyQuest";
import QuestEmptyState from "./QuestEmptyState";

const PERIODS: Array<{ id: LeaderboardPeriod; label: string }> = [
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "all", label: "All-time" },
];

function Avatar({ entry }: { entry: LeaderboardEntry }) {
  if (entry.avatar_url) {
    return (
      <span
        className="h-8 w-8 shrink-0 rounded-full border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] bg-cover bg-center"
        style={{ backgroundImage: `url(${entry.avatar_url})` }}
        role="img"
        aria-label={entry.display_name}
      />
    );
  }
  return (
    <span className="ticket-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] text-[13px] font-semibold text-[var(--ticket-value)]">
      {entry.display_name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/** Podium ranks are printed brighter; everything below is plain ledger ink. */
function rankTone(rank: number) {
  if (rank === 1) return "text-[#FBBF24]";
  if (rank === 2) return "text-[var(--ticket-ink)]";
  if (rank === 3) return "text-[#D97706]";
  return "text-[var(--ticket-ink-faint)]";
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
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="ticket-eyebrow">Community standing</h2>
        <div className="flex gap-px overflow-hidden rounded-[5px] border border-[var(--ticket-rule)] bg-[var(--ticket-rule)]">
          {PERIODS.map((item) => (
            <button
              key={item.id}
              onClick={() => onPeriodChange(item.id)}
              aria-pressed={period === item.id}
              className={`ticket-data h-9 min-w-[72px] px-3 text-[11px] font-medium uppercase tracking-[0.1em] transition-colors ${
                period === item.id
                  ? "bg-[var(--ticket-value)] text-[#0D0F0A]"
                  : "bg-[var(--ticket-stock)] text-[var(--ticket-ink-faint)] hover:text-[var(--ticket-ink)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {signedIn && ownRank ? (
        <div className="mb-4 flex items-center justify-between rounded-[6px] border border-[var(--ticket-edge-strong)] bg-[var(--ticket-value-dim)] px-4 py-3">
          <span className="ticket-eyebrow !text-[var(--ticket-ink-soft)]">
            Your standing
          </span>
          <span className="ticket-data text-[14px] font-semibold text-[var(--ticket-value)]">
            #{ownRank} · {ownScore.toLocaleString()} pts
          </span>
        </div>
      ) : null}

      {entries.length ? (
        <div className="overflow-hidden rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)]">
          <ul className="divide-y divide-[var(--ticket-rule)]">
            {entries.map((entry) => (
              <li
                key={entry.user_id}
                className={`grid grid-cols-[40px_32px_1fr_auto] items-center gap-3 px-4 py-3 ${
                  entry.is_current_user ? "bg-[var(--ticket-value-dim)]" : ""
                }`}
              >
                <span className={`ticket-data text-[13px] font-semibold ${rankTone(entry.rank)}`}>
                  #{entry.rank}
                </span>
                <Avatar entry={entry} />
                <span className="ticket-body flex min-w-0 items-center gap-2 truncate text-[14px] font-medium text-[var(--ticket-ink)]">
                  <span className="truncate">{entry.display_name}</span>
                  {entry.is_current_user && (
                    <span className="ticket-eyebrow shrink-0 !text-[9px] !text-[var(--ticket-value)]">
                      You
                    </span>
                  )}
                </span>
                <span className="ticket-data text-[14px] font-semibold text-[var(--ticket-value)]">
                  {entry.score.toLocaleString()}
                </span>
              </li>
            ))}
            {signedIn && ownRank && !ownVisible ? (
              <li className="grid grid-cols-[40px_32px_1fr_auto] items-center gap-3 bg-[var(--ticket-value-dim)] px-4 py-3">
                <span className="ticket-data text-[13px] font-semibold text-[var(--ticket-ink-faint)]">
                  #{ownRank}
                </span>
                <span className="ticket-display flex h-8 w-8 items-center justify-center rounded-full border border-[var(--ticket-rule)] text-[13px] text-[var(--ticket-value)]">
                  ★
                </span>
                <span className="ticket-body truncate text-[14px] text-[var(--ticket-ink)]">
                  You{" "}
                  <span className="ticket-data text-[11px] text-[var(--ticket-ink-faint)]">
                    outside the top {entries.length}
                  </span>
                </span>
                <span className="ticket-data text-[14px] font-semibold text-[var(--ticket-value)]">
                  {ownScore.toLocaleString()}
                </span>
              </li>
            ) : null}
          </ul>
        </div>
      ) : (
        <QuestEmptyState
          title="No rankings yet"
          detail="Complete a quest and you'll appear here."
          icon={FiUsers}
        />
      )}
    </section>
  );
}
