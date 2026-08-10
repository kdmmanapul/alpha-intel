"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiCalendar,
  FiGift,
  FiList,
  FiStar,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import LoginModalContent from "@/app/components/modal/LoginModal";
import HistoryLedger from "@/app/components/quests/HistoryLedger";
import QuestCard from "@/app/components/quests/QuestCard";
import QuestEmptyState from "@/app/components/quests/QuestEmptyState";
import QuestProgressCard from "@/app/components/quests/QuestProgressCard";
import QuestStatsHeader from "@/app/components/quests/QuestStatsHeader";
import QuestTabBar from "@/app/components/quests/QuestTabBar";
import RedemptionList from "@/app/components/quests/RedemptionList";
import RewardCard from "@/app/components/quests/RewardCard";
import {
  useCancelRedemption,
  useQuestDashboard,
  useQuestHistory,
  useQuestLeaderboard,
  useQuestRewards,
  useRedeemReward,
  useSubmitQuest,
} from "@/lib/hooks/useQuests";
import type {
  DailyQuest,
  QuestReward,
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


export default function DailyQuestsPage() {
  const { user, hasVerifiedDiscordRole } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const [tab, setTab] = useState<Tab>("today");
  const [period, setPeriod] = useState("weekly");
  const [error, setError] = useState("");
  const [redeemTarget, setRedeemTarget] = useState<QuestReward | null>(null);
  const [redeemNote, setRedeemNote] = useState("");
  const [redeemKey, setRedeemKey] = useState("");
  const [cancelTarget, setCancelTarget] = useState<RewardRedemption | null>(
    null,
  );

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

  const userId = user?.id ?? null;
  const dashboardQuery = useQuestDashboard(userId);
  const historyQuery = useQuestHistory(userId, tab === "history");
  const rewardsQuery = useQuestRewards(userId, tab === "rewards");
  const leaderboardQuery = useQuestLeaderboard(
    userId,
    period,
    tab === "leaderboard",
  );
  const submitQuest = useSubmitQuest();
  const redeemReward = useRedeemReward();
  const cancelRedemptionMutation = useCancelRedemption();

  const dashboard = dashboardQuery.data ?? null;
  const loading = dashboardQuery.isPending;
  const history = historyQuery.data ?? {
    submissions: [],
    transactions: [],
    redemptions: [],
  };
  const rewards = rewardsQuery.data?.rewards ?? [];
  const redemptions = rewardsQuery.data?.redemptions ?? [];
  const leaders = leaderboardQuery.data?.entries ?? [];
  const ownRank = leaderboardQuery.data?.own_rank ?? null;
  const queryError =
    [dashboardQuery, historyQuery, rewardsQuery, leaderboardQuery]
      .map((query) => query.error?.message)
      .find(Boolean) ?? "";
  const shownError = error || queryError;

  const complete = async (quest: DailyQuest, proof: string) => {
    try {
      await submitQuest.mutateAsync({
        questId: quest.id,
        proof: proof || null,
      });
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
    try {
      await redeemReward.mutateAsync({
        rewardId: redeemTarget.id,
        note: redeemNote || null,
        requestKey: redeemKey,
      });
      setRedeemTarget(null);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to redeem reward",
      );
    }
  };
  const cancelRedemption = async () => {
    if (!cancelTarget) return;
    try {
      await cancelRedemptionMutation.mutateAsync({
        redemptionId: cancelTarget.id,
      });
      setCancelTarget(null);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to cancel redemption",
      );
    }
  };
  const redeeming = redeemReward.isPending;
  const cancelling = cancelRedemptionMutation.isPending;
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
    <main className="min-h-screen bg-[#141614] px-5 py-8 text-white lg:px-8 lg:py-10">
      <div className="mx-auto max-w-[1240px]">
        <header className="mb-8 border-b border-white/10 pb-7">
          <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-[#A2FE00]">
            Activity rewards
          </p>
          <h1
            className="text-3xl font-bold lg:text-4xl"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            Daily Quest
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9CA3AF]">
            Complete community missions, build your streak, and exchange earned
            points for rewards.
          </p>
        </header>
        {shownError && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-md border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">
            <span>{shownError}</span>
            <button onClick={() => setError("")} aria-label="Dismiss">
              <FiX />
            </button>
          </div>
        )}
        <QuestStatsHeader
          balance={dashboard?.account?.balance ?? 0}
          lifetime={dashboard?.account?.lifetime_earned ?? 0}
          streak={dashboard?.streak?.current_streak ?? 0}
          completedToday={dashboard?.completed_today ?? 0}
          totalToday={dashboard?.total_today ?? 0}
        />
        <div className="mb-6">
          <QuestTabBar tabs={tabs} active={tab} onChange={setTab} />
        </div>
        {loading ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-56 animate-pulse rounded-lg bg-white/5"
              />
            ))}
          </div>
        ) : tab === "today" ? (
          <>
            <QuestProgressCard
              progress={progress}
              upcomingMilestone={upcomingMilestone}
            />
            <div className="grid gap-4 lg:grid-cols-2">
              {dashboard?.quests.length ? (
                dashboard.quests.map((quest) => (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    signedIn={Boolean(user)}
                    verified={hasVerifiedDiscordRole}
                    onComplete={complete}
                    onSignIn={openLogin}
                  />
                ))
              ) : (
                <QuestEmptyState
                  title="No daily quests are active"
                  detail="New quests appear here every day — check back soon."
                  icon={FiCalendar}
                />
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
                  signedIn={Boolean(user)}
                  verified={hasVerifiedDiscordRole}
                  onComplete={complete}
                  onSignIn={openLogin}
                />
              ))
            ) : (
              <QuestEmptyState
                title="No bonus quests are active"
                detail="One-shot bonus quests will appear here."
                icon={FiStar}
              />
            )}
          </div>
        ) : tab === "history" ? (
          !user ? (
            <QuestEmptyState
              title="Sign in to view your activity history"
              detail="Your submissions and point ledger live here."
              icon={FiList}
            />
          ) : (
            <HistoryLedger
              submissions={history.submissions}
              transactions={history.transactions}
            />
          )
        ) : tab === "rewards" ? (
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {rewards.length ? (
                rewards.map((reward) => (
                  <RewardCard
                    key={reward.id}
                    reward={reward}
                    signedIn={Boolean(user)}
                    balance={dashboard?.account?.balance ?? 0}
                    onRedeem={openRedemption}
                  />
                ))
              ) : (
                <QuestEmptyState
                  title="No rewards are available"
                  detail="Published rewards will appear here — keep earning points."
                  icon={FiGift}
                />
              )}
            </div>
            {user && redemptions.length > 0 && (
              <RedemptionList
                redemptions={redemptions}
                onCancel={setCancelTarget}
              />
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
