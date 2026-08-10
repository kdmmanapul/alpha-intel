"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAward,
  FiCalendar,
  FiCheck,
  FiClock,
  FiExternalLink,
  FiGift,
  FiList,
  FiSend,
  FiShield,
  FiStar,
  FiTrendingUp,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import LoginModalContent from "@/app/components/modal/LoginModal";
import type {
  DailyQuest,
  LeaderboardEntry,
  PointTransaction,
  QuestDashboard,
  QuestReward,
  QuestSubmission,
  RewardRedemption,
} from "@/lib/types/dailyQuest";

type Tab = "today" | "bonus" | "history" | "rewards" | "leaderboard";
const tabs: Array<{ id: Tab; label: string; icon: typeof FiCalendar }> = [
  { id: "today", label: "Today", icon: FiCalendar },
  { id: "bonus", label: "Bonus", icon: FiStar },
  { id: "history", label: "History", icon: FiList },
  { id: "rewards", label: "Rewards", icon: FiGift },
  { id: "leaderboard", label: "Leaderboard", icon: FiUsers },
];

async function fetchJson(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Request failed");
  return body;
}

function statusColor(status?: string) {
  if (status === "accepted" || status === "fulfilled") return "#A2FE00";
  if (
    status === "pending_review" ||
    status === "pending" ||
    status === "approved"
  )
    return "#FBBF24";
  if (status === "rejected" || status === "cancelled") return "#F87171";
  return "#9CA3AF";
}

function QuestCard({
  quest,
  user,
  verified,
  onComplete,
  onSignIn,
}: {
  quest: DailyQuest;
  user: unknown;
  verified: boolean;
  onComplete: (quest: DailyQuest, proof: string) => Promise<void>;
  onSignIn: () => void;
}) {
  const [proof, setProof] = useState(
    quest.submission?.status === "rejected"
      ? (quest.submission.proof_text ?? "")
      : "",
  );
  const [busy, setBusy] = useState(false);
  const submission = quest.submission;
  const blocked = quest.eligibility === "verified_discord" && !verified;
  const complete = async () => {
    setBusy(true);
    try {
      await onComplete(quest, proof);
    } finally {
      setBusy(false);
    }
  };
  return (
    <article className="rounded-lg border border-white/10 bg-[#1A1C1A] p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded bg-[#A2FE00]/10 px-2 py-1 text-xs font-bold text-[#A2FE00]">
              +{quest.points} pts
            </span>
            <span className="text-xs capitalize text-[#6B7280]">
              {quest.eligibility.replace("_", " ")}
            </span>
            {quest.proof_mode === "auto_check" && (
              <span className="rounded bg-[#60A5FA]/10 px-2 py-1 text-[11px] font-semibold text-[#60A5FA]">
                Instant verify
              </span>
            )}
            {quest.category && (
              <span className="rounded bg-white/5 px-2 py-1 text-[11px] font-medium text-[#9CA3AF]">
                {quest.category}
              </span>
            )}
            {typeof quest.remaining === "number" && (
              <span
                className={`rounded px-2 py-1 text-[11px] font-semibold ${
                  quest.remaining > 0
                    ? "bg-amber-400/10 text-amber-300"
                    : "bg-red-400/10 text-red-300"
                }`}
              >
                {quest.remaining > 0
                  ? `${quest.remaining} left`
                  : "Fully claimed"}
              </span>
            )}
          </div>
          <h2 className="text-lg font-bold text-white">
            {quest.icon && <span className="mr-1.5">{quest.icon}</span>}
            {quest.title}
          </h2>
        </div>
        {submission && (
          <span
            className="shrink-0 rounded border px-2 py-1 text-[11px] font-semibold capitalize"
            style={{
              color: statusColor(submission.status),
              borderColor: `${statusColor(submission.status)}44`,
            }}
          >
            {submission.status.replace("_", " ")}
          </span>
        )}
      </div>
      {quest.description && (
        <p className="text-sm leading-6 text-[#D1D5DB]">{quest.description}</p>
      )}
      {quest.instructions && (
        <p className="mt-3 whitespace-pre-wrap text-xs leading-5 text-[#9CA3AF]">
          {quest.instructions}
        </p>
      )}
      {quest.action_url && (
        <a
          href={quest.action_url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#60A5FA]"
        >
          Open task <FiExternalLink />
        </a>
      )}
      {!user ? (
        <button
          type="button"
          onClick={onSignIn}
          className="mt-5 flex h-10 items-center justify-center rounded-md border border-[#A2FE00]/40 text-sm font-semibold text-[#A2FE00]"
        >
          Sign in to participate
        </button>
      ) : blocked ? (
        <a
          href="/profile"
          className="mt-5 flex h-10 items-center justify-center gap-2 rounded-md border border-amber-400/30 text-sm font-semibold text-amber-300"
        >
          <FiShield /> Verify Discord membership
        </a>
      ) : submission && submission.status !== "rejected" ? (
        <div
          className="mt-5 rounded-md bg-white/5 p-3 text-sm leading-6"
          style={{ color: statusColor(submission.status) }}
        >
          {submission.status === "accepted"
            ? `${submission.points_awarded} points awarded.`
            : "Your proof is waiting for admin review."}
        </div>
      ) : quest.remaining === 0 ? (
        <div className="mt-5 rounded-md border border-red-400/20 bg-red-400/5 p-3 text-sm leading-6 text-red-200">
          This quest has been fully claimed.
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {quest.proof_mode !== "instant" && (
            <div>
              <label className="mb-1.5 block text-xs text-[#D1D5DB]">
                {quest.proof_label}
              </label>
              <input
                type={quest.proof_type === "url" ? "url" : "text"}
                value={proof}
                onChange={(event) => setProof(event.target.value)}
                placeholder={
                  quest.proof_type === "url" ? "https://..." : "Enter proof"
                }
                className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white outline-none focus:border-[#A2FE00]/50"
              />
            </div>
          )}
          {submission?.rejection_reason && (
            <p className="rounded-md border border-red-400/20 bg-red-400/5 p-3 text-xs leading-5 text-red-200">
              Changes requested: {submission.rejection_reason}
            </p>
          )}
          <button
            disabled={
              busy || (quest.proof_mode !== "instant" && !proof.trim())
            }
            onClick={() => void complete()}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#A2FE00] text-sm font-semibold text-[#090B09] disabled:opacity-50"
          >
            <FiSend />{" "}
            {busy
              ? "Submitting..."
              : submission
                ? "Resubmit proof"
                : quest.proof_mode === "instant"
                  ? "Mark complete"
                  : quest.proof_mode === "auto_check"
                    ? "Verify & complete"
                    : "Submit proof"}
          </button>
        </div>
      )}
    </article>
  );
}

export default function DailyQuestsPage() {
  const { user, hasVerifiedDiscordRole } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const [tab, setTab] = useState<Tab>("today");
  const [dashboard, setDashboard] = useState<QuestDashboard | null>(null);
  const [history, setHistory] = useState<{
    submissions: QuestSubmission[];
    transactions: PointTransaction[];
    redemptions: RewardRedemption[];
  }>({ submissions: [], transactions: [], redemptions: [] });
  const [rewards, setRewards] = useState<QuestReward[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [period, setPeriod] = useState("weekly");
  const [ownRank, setOwnRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [redeemTarget, setRedeemTarget] = useState<QuestReward | null>(null);
  const [redeemNote, setRedeemNote] = useState("");
  const [redeemKey, setRedeemKey] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<RewardRedemption | null>(
    null,
  );
  const [cancelling, setCancelling] = useState(false);

  const openLogin = useCallback(() => {
    openModal({
      component: <LoginModalContent onClose={closeModal} next={`/daily-quests?tab=${tab}`} />,
      maxWidth: "440px",
    });
  }, [closeModal, openModal, tab]);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("tab") as Tab | null;
    if (requested && tabs.some((item) => item.id === requested)) setTab(requested);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/daily-quests", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to load quests");
      setDashboard(body);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to load quests",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (tab !== "history" || !user) return;
    void fetchJson("/api/daily-quests/history", { cache: "no-store" })
      .then(setHistory)
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Unable to load history",
        ),
      );
  }, [tab, user]);
  useEffect(() => {
    if (tab !== "rewards") return;
    void fetchJson("/api/rewards", { cache: "no-store" })
      .then((body) => {
        setRewards(body.rewards ?? []);
        setRedemptions(body.redemptions ?? []);
      })
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Unable to load rewards",
        ),
      );
  }, [tab]);
  useEffect(() => {
    if (tab !== "leaderboard") return;
    void fetchJson(`/api/daily-quests/leaderboard?period=${period}`, {
      cache: "no-store",
    })
      .then((body) => {
        setLeaders(body.entries ?? []);
        setOwnRank(body.own_rank ?? null);
      })
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Unable to load leaderboard",
        ),
      );
  }, [tab, period]);

  const complete = async (quest: DailyQuest, proof: string) => {
    try {
      await fetchJson(`/api/daily-quests/${quest.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proof_text: proof || null }),
      });
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to submit quest",
      );
    }
  };
  const openRedemption = (reward: QuestReward) => {
    if (!user) {
      setError("Sign in to redeem rewards");
      return;
    }
    setRedeemTarget(reward);
    setRedeemNote("");
    setRedeemKey(crypto.randomUUID());
  };
  const redeem = async () => {
    if (!redeemTarget) return;
    setRedeeming(true);
    try {
      const response = await fetch(`/api/rewards/${redeemTarget.id}/redeem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_note: redeemNote || null,
          request_key: redeemKey,
        }),
      });
      const body = await response.json();
      if (!response.ok)
        throw new Error(body.error || "Unable to redeem reward");

      setRedeemTarget(null);
      await load();
      const rewardResponse = await fetch("/api/rewards", { cache: "no-store" });
      const refreshed = await rewardResponse.json();
      if (!rewardResponse.ok)
        throw new Error(refreshed.error || "Unable to refresh rewards");
      setRewards(refreshed.rewards ?? []);
      setRedemptions(refreshed.redemptions ?? []);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to redeem reward",
      );
    } finally {
      setRedeeming(false);
    }
  };
  const cancelRedemption = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const response = await fetch(`/api/redemptions/${cancelTarget.id}`, {
        method: "DELETE",
      });
      const body = await response.json();
      if (!response.ok)
        throw new Error(body.error || "Unable to cancel redemption");
      await load();
      setRedemptions((items) =>
        items.map((item) =>
          item.id === cancelTarget.id ? body.redemption : item,
        ),
      );
      setCancelTarget(null);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to cancel redemption",
      );
    } finally {
      setCancelling(false);
    }
  };
  const progress = dashboard?.total_today
    ? Math.round((dashboard.completed_today / dashboard.total_today) * 100)
    : 0;
  const upcomingMilestone = useMemo(
    () =>
      dashboard?.milestones.find(
        (item) => item.days > (dashboard.streak?.current_streak ?? 0),
      ),
    [dashboard],
  );

  return (
    <main className="min-h-screen bg-[#141614] px-4 py-7 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px]">
        <header className="mb-6 border-b border-white/10 pb-6">
          <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-[#A2FE00]">
            Activity rewards
          </p>
          <h1 className="text-3xl font-bold lg:text-4xl">Daily Quest</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9CA3AF]">
            Complete community missions, build your streak, and exchange earned
            points for rewards.
          </p>
        </header>
        {error && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-md border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">
            <span>{error}</span>
            <button onClick={() => setError("")} aria-label="Dismiss">
              <FiX />
            </button>
          </div>
        )}
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-lg border border-white/10 bg-[#1A1C1A] p-4">
            <FiAward className="mb-3 text-[#A2FE00]" />
            <p className="text-2xl font-bold">
              {dashboard?.account?.balance ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#9CA3AF]">Spendable points</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#1A1C1A] p-4">
            <FiTrendingUp className="mb-3 text-[#60A5FA]" />
            <p className="text-2xl font-bold">
              {dashboard?.account?.lifetime_earned ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#9CA3AF]">Lifetime earned</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#1A1C1A] p-4">
            <FiStar className="mb-3 text-[#FBBF24]" />
            <p className="text-2xl font-bold">
              {dashboard?.streak?.current_streak ?? 0} days
            </p>
            <p className="mt-1 text-xs text-[#9CA3AF]">Current streak</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#1A1C1A] p-4">
            <FiCheck className="mb-3 text-[#C084FC]" />
            <p className="text-2xl font-bold">
              {dashboard?.completed_today ?? 0}/{dashboard?.total_today ?? 0}
            </p>
            <p className="mt-1 text-xs text-[#9CA3AF]">Today complete</p>
          </div>
        </div>
        <div className="mb-6">
          <div className="grid grid-cols-5 gap-1 rounded-md border border-white/10 bg-black/20 p-1">
            {tabs.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className="flex h-12 min-w-0 flex-col items-center justify-center gap-1 rounded px-1 text-[10px] font-medium sm:h-10 sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
                style={{
                  background: tab === item.id ? "#A2FE00" : "transparent",
                  color: tab === item.id ? "#090B09" : "#9CA3AF",
                }}
              >
                <item.icon />
                {item.label}
              </button>
            ))}
          </div>
        </div>
        {loading ? (
          <div className="h-72 animate-pulse rounded-lg bg-white/5" />
        ) : tab === "today" ? (
          <>
            <section className="mb-5 rounded-lg border border-white/10 bg-[#1A1C1A] p-5">
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="font-semibold">Daily progress</span>
                <span className="text-[#A2FE00]">{progress}%</span>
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
            <div className="grid gap-4 lg:grid-cols-2">
              {dashboard?.quests.length ? (
                dashboard.quests.map((quest) => (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    user={user}
                    verified={hasVerifiedDiscordRole}
                    onComplete={complete}
                    onSignIn={openLogin}
                  />
                ))
              ) : (
                <Empty label="No daily quests are active." />
              )}
            </div>
          </>
        ) : tab === "bonus" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {dashboard?.bonus_quests.length ? (
              dashboard.bonus_quests.map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  user={user}
                  verified={hasVerifiedDiscordRole}
                  onComplete={complete}
                  onSignIn={openLogin}
                />
              ))
            ) : (
              <Empty label="No bonus quests are active." />
            )}
          </div>
        ) : tab === "history" ? (
          !user ? (
            <Empty label="Sign in to view your activity history." />
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <section>
                <h2 className="mb-3 text-lg font-bold">Quest submissions</h2>
                <div className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A]">
                  {history.submissions.length ? (
                    history.submissions.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 p-4"
                      >
                        <div>
                          <p className="font-medium">{item.quest?.title}</p>
                          <p className="mt-1 text-xs text-[#9CA3AF]">
                            {item.occurrence_date}
                          </p>
                        </div>
                        <span
                          className="text-xs capitalize"
                          style={{ color: statusColor(item.status) }}
                        >
                          {item.status.replace("_", " ")}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="p-5 text-sm text-[#9CA3AF]">
                      No submissions yet.
                    </p>
                  )}
                </div>
              </section>
              <section>
                <h2 className="mb-3 text-lg font-bold">Point ledger</h2>
                <div className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A]">
                  {history.transactions.length ? (
                    history.transactions.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 p-4"
                      >
                        <div>
                          <p className="font-medium">
                            {item.reason ||
                              item.transaction_type.replaceAll("_", " ")}
                          </p>
                          <p className="mt-1 text-xs text-[#9CA3AF]">
                            {new Date(item.created_at).toLocaleString()}
                          </p>
                        </div>
                        <span
                          className="font-bold"
                          style={{
                            color: item.amount > 0 ? "#A2FE00" : "#F87171",
                          }}
                        >
                          {item.amount > 0 ? "+" : ""}
                          {item.amount}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="p-5 text-sm text-[#9CA3AF]">
                      No point activity yet.
                    </p>
                  )}
                </div>
              </section>
            </div>
          )
        ) : tab === "rewards" ? (
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {rewards.length ? (
                rewards.map((reward) => (
                  <article
                    key={reward.id}
                    className="overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A]"
                  >
                    {reward.image_url && (
                      <div
                        className="h-36 bg-cover bg-center"
                        style={{ backgroundImage: `url(${reward.image_url})` }}
                      />
                    )}
                    <div className="p-5">
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <h2 className="font-bold">{reward.title}</h2>
                        <span className="shrink-0 text-sm font-bold text-[#A2FE00]">
                          {reward.point_cost} pts
                        </span>
                      </div>
                      <p className="text-sm leading-6 text-[#9CA3AF]">
                        {reward.description}
                      </p>
                      <p className="mt-3 text-xs text-[#6B7280]">
                        {reward.stock_quantity === null
                          ? "Unlimited availability"
                          : `${reward.stock_quantity} remaining`}
                      </p>
                      <button
                        disabled={
                          !user ||
                          (dashboard?.account?.balance ?? 0) <
                            reward.point_cost ||
                          reward.stock_quantity === 0
                        }
                        onClick={() => openRedemption(reward)}
                        className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#A2FE00] text-sm font-semibold text-[#090B09] disabled:opacity-40"
                      >
                        <FiGift />
                        {!user
                          ? "Sign in to redeem"
                          : (dashboard?.account?.balance ?? 0) <
                              reward.point_cost
                            ? "Not enough points"
                            : reward.stock_quantity === 0
                              ? "Out of stock"
                              : "Redeem"}
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <Empty label="No rewards are available." />
              )}
            </div>
            {user && redemptions.length > 0 && (
              <section className="mt-8">
                <h2 className="mb-3 text-lg font-bold">Your redemptions</h2>
                <div className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A]">
                  {redemptions.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-medium">{item.reward?.title}</p>
                        <p className="mt-1 text-xs text-[#9CA3AF]">
                          {item.point_cost} points /{" "}
                          {new Date(item.requested_at).toLocaleString()}
                        </p>
                        {item.admin_note && (
                          <p className="mt-2 text-xs text-[#D1D5DB]">
                            {item.admin_note}
                          </p>
                        )}
                        {["approved", "fulfilled"].includes(item.status) &&
                          item.reward?.fulfillment_instructions && (
                            <p className="mt-2 rounded bg-white/5 p-2 text-xs leading-5 text-[#D1D5DB]">
                              {item.reward.fulfillment_instructions}
                            </p>
                          )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className="text-xs capitalize"
                          style={{ color: statusColor(item.status) }}
                        >
                          {item.status}
                        </span>
                        {item.status === "pending" && (
                          <button
                            onClick={() => setCancelTarget(item)}
                            className="h-8 rounded border border-red-400/30 px-3 text-xs text-red-300"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <section>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">Community leaderboard</h2>
                {ownRank && (
                  <p className="mt-1 text-xs text-[#A2FE00]">
                    Your rank: #{ownRank}
                  </p>
                )}
              </div>
              <div className="flex rounded-md border border-white/10 bg-black/20 p-1">
                {["weekly", "monthly", "all"].map((item) => (
                  <button
                    key={item}
                    onClick={() => setPeriod(item)}
                    className="h-8 rounded px-3 text-xs capitalize"
                    style={{
                      background:
                        period === item ? "rgba(162,254,0,.15)" : "transparent",
                      color: period === item ? "#A2FE00" : "#9CA3AF",
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A]">
              {leaders.length ? (
                leaders.map((entry) => (
                  <div
                    key={entry.user_id}
                    className="grid grid-cols-[44px_1fr_auto] items-center gap-3 p-4"
                    style={{
                      background: entry.is_current_user
                        ? "rgba(162,254,0,.06)"
                        : undefined,
                    }}
                  >
                    <span className="font-bold text-[#6B7280]">
                      #{entry.rank}
                    </span>
                    <span className="font-medium">
                      {entry.is_current_user ? "You" : entry.display_name}
                    </span>
                    <span className="font-bold text-[#A2FE00]">
                      {entry.score} pts
                    </span>
                  </div>
                ))
              ) : (
                <p className="p-5 text-sm text-[#9CA3AF]">No rankings yet.</p>
              )}
            </div>
          </section>
        )}
        {redeemTarget && (
          <Dialog
            title={`Redeem ${redeemTarget.title}`}
            onClose={() => !redeeming && setRedeemTarget(null)}
          >
            <p className="text-sm leading-6 text-[#D1D5DB]">
              This reserves{" "}
              <strong className="text-white">
                {redeemTarget.point_cost} points
              </strong>{" "}
              immediately while an admin processes your request.
            </p>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-xs text-[#9CA3AF]">
                Fulfillment note (optional)
              </span>
              <textarea
                value={redeemNote}
                onChange={(event) => setRedeemNote(event.target.value)}
                maxLength={1000}
                className="min-h-24 w-full rounded-md border border-white/10 bg-black/20 p-3 text-sm text-white outline-none focus:border-[#A2FE00]/50"
              />
            </label>
            <button
              disabled={redeeming}
              onClick={() => void redeem()}
              className="mt-4 h-10 w-full rounded-md bg-[#A2FE00] text-sm font-semibold text-[#090B09] disabled:opacity-50"
            >
              {redeeming
                ? "Reserving..."
                : `Reserve ${redeemTarget.point_cost} points`}
            </button>
          </Dialog>
        )}
        {cancelTarget && (
          <Dialog
            title="Cancel redemption?"
            onClose={() => !cancelling && setCancelTarget(null)}
          >
            <p className="text-sm leading-6 text-[#D1D5DB]">
              The request will be cancelled and {cancelTarget.point_cost}{" "}
              reserved points will be refunded.
            </p>
            <button
              disabled={cancelling}
              onClick={() => void cancelRedemption()}
              className="mt-4 h-10 w-full rounded-md bg-red-400/15 text-sm font-semibold text-red-300 disabled:opacity-50"
            >
              {cancelling ? "Cancelling..." : "Cancel and refund"}
            </button>
          </Dialog>
        )}
      </div>
    </main>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-white/10 p-6 text-center text-sm text-[#9CA3AF]">
      <FiClock className="mb-3 text-3xl text-[#595959]" />
      {label}
    </div>
  );
}
function Dialog({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md rounded-lg border border-white/10 bg-[#1A1C1A] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 items-center justify-center rounded text-[#9CA3AF] hover:bg-white/5"
          >
            <FiX />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
