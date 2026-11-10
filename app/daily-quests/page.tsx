"use client";

import { useCallback, useEffect, useState } from "react";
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
import LeaderboardTable from "@/app/components/quests/LeaderboardTable";
import QuestCard from "@/app/components/quests/QuestCard";
import QuestDialog from "@/app/components/quests/QuestDialog";
import QuestEmptyState from "@/app/components/quests/QuestEmptyState";
import QuestProgressCard from "@/app/components/quests/QuestProgressCard";
import QuestSection from "@/app/components/quests/QuestSection";
import { ENGAGEMENT_SECTION_LABEL } from "@/lib/constants/socialEngagement";
import QuestStatsHeader from "@/app/components/quests/QuestStatsHeader";
import QuestTabBar from "@/app/components/quests/QuestTabBar";
import RedemptionList from "@/app/components/quests/RedemptionList";
import RewardCard from "@/app/components/quests/RewardCard";
import SocialLinkSheet from "@/app/components/quests/SocialLinkSheet";
import TicketStackProvider from "@/app/components/quests/ticket/TicketStackProvider";
import {
  useCancelRedemption,
  useQuestDashboard,
  useQuestHistory,
  useQuestLeaderboard,
  useQuestRewards,
  useRedeemReward,
  useSubmitQuest,
} from "@/lib/hooks/useQuests";
import { hapticSuccess } from "@/lib/native/haptics";
import type {
  DailyQuest,
  LeaderboardPeriod,
  QuestReward,
  RewardRedemption,
} from "@/lib/types/dailyQuest";

type Tab = "today" | "bonus" | "history" | "rewards" | "leaderboard";

const TABS: Array<{ id: Tab; label: string; icon: typeof FiCalendar }> = [
  { id: "today", label: "Today", icon: FiCalendar },
  { id: "bonus", label: "Bonus", icon: FiStar },
  { id: "history", label: "History", icon: FiList },
  { id: "rewards", label: "Rewards", icon: FiGift },
  { id: "leaderboard", label: "Ranks", icon: FiUsers },
];

export default function DailyQuestsPage() {
  return (
    <TicketStackProvider>
      <QuestLedger />
    </TicketStackProvider>
  );
}

function QuestLedger() {
  const { user, hasVerifiedDiscordRole } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const [tab, setTab] = useState<Tab>("today");
  const [period, setPeriod] = useState<LeaderboardPeriod>("weekly");
  const [error, setError] = useState("");
  const [redeemTarget, setRedeemTarget] = useState<QuestReward | null>(null);
  const [redeemNote, setRedeemNote] = useState("");
  const [redeemKey, setRedeemKey] = useState("");
  const [cancelTarget, setCancelTarget] = useState<RewardRedemption | null>(null);

  const openLogin = useCallback(() => {
    openModal({
      component: <LoginModalContent onClose={closeModal} next={`/daily-quests?tab=${tab}`} />,
      maxWidth: "440px",
    });
  }, [closeModal, openModal, tab]);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("tab") as Tab | null;
    if (requested && TABS.some((item) => item.id === requested)) setTab(requested);
  }, []);

  const userId = user?.id ?? null;
  const dashboardQuery = useQuestDashboard(userId);
  const historyQuery = useQuestHistory(userId, tab === "history");
  const rewardsQuery = useQuestRewards(userId, tab === "rewards");
  const leaderboardQuery = useQuestLeaderboard(userId, period, tab === "leaderboard");
  const submitQuest = useSubmitQuest();
  const redeemReward = useRedeemReward();
  const cancelRedemptionMutation = useCancelRedemption();

  const dashboard = dashboardQuery.data ?? null;
  const loading = dashboardQuery.isPending;
  const history = historyQuery.data ?? { submissions: [], transactions: [], redemptions: [] };
  const rewards = rewardsQuery.data?.rewards ?? [];
  const redemptions = rewardsQuery.data?.redemptions ?? [];
  const balance = dashboard?.account?.balance ?? 0;
  const currentStreak = dashboard?.streak?.current_streak ?? 0;

  const queryError =
    [dashboardQuery, historyQuery, rewardsQuery, leaderboardQuery]
      .map((query) => query.error?.message)
      .find(Boolean) ?? "";
  const shownError = error || queryError;

  const openLinkSheet = useCallback(
    (quest: DailyQuest) => {
      if (!quest.social_platform) return;
      openModal({
        component: (
          <SocialLinkSheet
            platform={quest.social_platform}
            userId={userId}
            onDone={closeModal}
          />
        ),
        maxWidth: "440px",
      });
    },
    [closeModal, openModal, userId],
  );

  const complete = async (quest: DailyQuest, proof: string) => {
    try {
      await submitQuest.mutateAsync({ questId: quest.id, proof: proof || null });
      hapticSuccess();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to submit quest");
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
      hapticSuccess();
      setRedeemTarget(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to redeem reward");
    }
  };

  const cancelRedemption = async () => {
    if (!cancelTarget) return;
    try {
      await cancelRedemptionMutation.mutateAsync({ redemptionId: cancelTarget.id });
      setCancelTarget(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to cancel redemption");
    }
  };

  const redeeming = redeemReward.isPending;
  const cancelling = cancelRedemptionMutation.isPending;
  const progress = dashboard?.total_today
    ? Math.round((dashboard.completed_today / dashboard.total_today) * 100)
    : 0;

  const cardProps = {
    signedIn: Boolean(user),
    verified: hasVerifiedDiscordRole,
    onComplete: complete,
    onSignIn: openLogin,
    onLinkAccount: openLinkSheet,
  };

  return (
    <main className="min-h-screen bg-[var(--color-bg-base)] px-4 py-7 text-[var(--ticket-ink)] lg:px-8 lg:py-10">
      <div className="mx-auto max-w-[1240px]">
        <header className="mb-7">
          <p className="ticket-eyebrow mb-2">Earn · spend · enter</p>
          <h1 className="ticket-display text-[38px] font-bold leading-[0.95] tracking-[-0.01em] lg:text-[52px]">
            Quest ledger
          </h1>
          <p className="ticket-body mt-2.5 max-w-xl text-[14px] leading-relaxed text-[var(--ticket-ink-soft)]">
            Every action is a stub. Earn points, keep your streak alive, and turn
            engagement into raffle tickets.
          </p>
        </header>

        {shownError && (
          <div className="ticket-body mb-5 flex items-center justify-between gap-3 rounded-[6px] border border-[rgba(248,113,113,0.3)] bg-[rgba(248,113,113,0.06)] px-4 py-3 text-[13px] text-[var(--ticket-void)]">
            <span>{shownError}</span>
            <button type="button" onClick={() => setError("")} aria-label="Dismiss error">
              <FiX aria-hidden="true" />
            </button>
          </div>
        )}

        <QuestStatsHeader
          balance={balance}
          lifetime={dashboard?.account?.lifetime_earned ?? 0}
          streak={currentStreak}
          longestStreak={dashboard?.streak?.longest_streak ?? 0}
          completedToday={dashboard?.completed_today ?? 0}
          totalToday={dashboard?.total_today ?? 0}
          ticketCount={dashboard?.ticket_count ?? 0}
        />

        <div className="mb-6">
          <QuestTabBar tabs={TABS} active={tab} onChange={setTab} />
        </div>

        {loading ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-40 animate-pulse rounded-[var(--ticket-radius)] bg-[var(--ticket-stock)]"
              />
            ))}
          </div>
        ) : tab === "today" ? (
          <>
            <QuestProgressCard
              progress={progress}
              currentStreak={currentStreak}
              milestones={dashboard?.milestones ?? []}
            />

            {dashboard?.engagement_quests?.length ? (
              <QuestSection label={ENGAGEMENT_SECTION_LABEL} count={dashboard.engagement_quests.length}>
                {dashboard.engagement_quests.map((quest) => (
                  <QuestCard key={quest.id} quest={quest} {...cardProps} />
                ))}
              </QuestSection>
            ) : null}

            <QuestSection label="Today" count={dashboard?.quests.length}>
              {dashboard?.quests.length ? (
                dashboard.quests.map((quest) => (
                  <QuestCard key={quest.id} quest={quest} {...cardProps} />
                ))
              ) : (
                <QuestEmptyState
                  title="Nothing issued today"
                  detail="New quests are printed here every day — check back soon."
                  icon={FiCalendar}
                />
              )}
            </QuestSection>
          </>
        ) : tab === "bonus" ? (
          <QuestSection label="Bonus · once only" count={dashboard?.bonus_quests.length}>
            {dashboard?.bonus_quests.length ? (
              dashboard.bonus_quests.map((quest) => (
                <QuestCard key={quest.id} quest={quest} {...cardProps} />
              ))
            ) : (
              <QuestEmptyState
                title="No bonus quests open"
                detail="One-shot quests worth bigger payouts land here."
                icon={FiStar}
              />
            )}
          </QuestSection>
        ) : tab === "history" ? (
          !user ? (
            <QuestEmptyState
              title="Sign in to see your ledger"
              detail="Your submissions and every point movement live here."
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
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {rewards.length ? (
                rewards.map((reward) => (
                  <RewardCard
                    key={reward.id}
                    reward={reward}
                    signedIn={Boolean(user)}
                    balance={balance}
                    onRedeem={openRedemption}
                  />
                ))
              ) : (
                <QuestEmptyState
                  title="The catalogue is empty"
                  detail="Rewards appear here as they're published — keep earning."
                  icon={FiGift}
                />
              )}
            </div>
            {user && redemptions.length > 0 && (
              <RedemptionList redemptions={redemptions} onCancel={setCancelTarget} />
            )}
          </>
        ) : (
          <LeaderboardTable
            entries={leaderboardQuery.data?.entries ?? []}
            ownRank={leaderboardQuery.data?.own_rank ?? null}
            ownScore={leaderboardQuery.data?.own_score ?? 0}
            signedIn={Boolean(user)}
            period={period}
            onPeriodChange={setPeriod}
          />
        )}

        {redeemTarget && (
          <QuestDialog
            title={`Redeem ${redeemTarget.title}`}
            onClose={() => !redeeming && setRedeemTarget(null)}
          >
            <p className="ticket-body text-[13px] leading-relaxed text-[var(--ticket-ink-soft)]">
              This holds{" "}
              <span className="ticket-data font-semibold text-[var(--ticket-value)]">
                {redeemTarget.point_cost.toLocaleString()} points
              </span>{" "}
              straight away while an admin processes it.
            </p>
            <label className="mt-4 block">
              <span className="ticket-eyebrow mb-1.5 block">Note for the team (optional)</span>
              <textarea
                value={redeemNote}
                onChange={(event) => setRedeemNote(event.target.value)}
                maxLength={1000}
                className="ticket-body min-h-24 w-full rounded-[6px] border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] p-3 text-[14px] text-[var(--ticket-ink)] outline-none focus:border-[var(--ticket-edge-strong)]"
              />
            </label>
            <button
              type="button"
              disabled={redeeming}
              onClick={() => void redeem()}
              className="ticket-display mt-4 h-11 w-full rounded-[6px] bg-[var(--ticket-value)] text-[15px] font-semibold uppercase tracking-[0.08em] text-[#0D0F0A] disabled:opacity-40"
            >
              {redeeming ? "Holding…" : `Hold ${redeemTarget.point_cost.toLocaleString()} points`}
            </button>
          </QuestDialog>
        )}

        {cancelTarget && (
          <QuestDialog
            title="Cancel this redemption?"
            onClose={() => !cancelling && setCancelTarget(null)}
          >
            <p className="ticket-body text-[13px] leading-relaxed text-[var(--ticket-ink-soft)]">
              The request is withdrawn and{" "}
              <span className="ticket-data font-semibold text-[var(--ticket-ink)]">
                {cancelTarget.point_cost.toLocaleString()}
              </span>{" "}
              held points go back to your balance.
            </p>
            <button
              type="button"
              disabled={cancelling}
              onClick={() => void cancelRedemption()}
              className="ticket-display mt-4 h-11 w-full rounded-[6px] border border-[rgba(248,113,113,0.35)] bg-[rgba(248,113,113,0.08)] text-[15px] font-semibold uppercase tracking-[0.08em] text-[var(--ticket-void)] disabled:opacity-40"
            >
              {cancelling ? "Cancelling…" : "Cancel and refund"}
            </button>
          </QuestDialog>
        )}
      </div>
    </main>
  );
}
