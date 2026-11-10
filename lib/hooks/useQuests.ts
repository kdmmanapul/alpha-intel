"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  LeaderboardEntry,
  LeaderboardPeriod,
  PointTransaction,
  QuestDashboard,
  QuestReward,
  QuestSubmission,
  RewardRedemption,
} from "@/lib/types/dailyQuest";

export interface QuestHistoryPayload {
  submissions: QuestSubmission[];
  transactions: PointTransaction[];
  redemptions: RewardRedemption[];
}

export interface QuestRewardsPayload {
  rewards: QuestReward[];
  redemptions: RewardRedemption[];
}

export interface QuestLeaderboardPayload {
  entries: LeaderboardEntry[];
  own_rank: number | null;
  own_score: number;
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...options });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || `Unable to load ${url}`);
  return body as T;
}

const dashboardKey = (userId: string | null) => ["quests", "dashboard", userId];

export function useQuestDashboard(userId: string | null) {
  return useQuery({
    queryKey: dashboardKey(userId),
    queryFn: () => fetchJson<QuestDashboard>("/api/daily-quests"),
  });
}

export function useQuestHistory(userId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ["quests", "history", userId],
    queryFn: () => fetchJson<QuestHistoryPayload>("/api/daily-quests/history"),
    enabled: enabled && Boolean(userId),
  });
}

export function useQuestRewards(userId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: ["quests", "rewards", userId],
    queryFn: () => fetchJson<QuestRewardsPayload>("/api/rewards"),
    enabled,
  });
}

export function useQuestLeaderboard(
  userId: string | null,
  period: LeaderboardPeriod,
  enabled: boolean,
) {
  return useQuery({
    queryKey: ["quests", "leaderboard", period, userId],
    queryFn: () =>
      fetchJson<QuestLeaderboardPayload>(
        `/api/daily-quests/leaderboard?period=${period}`,
      ),
    enabled,
  });
}

function useInvalidateQuests() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["quests"] });
}

export function useSubmitQuest() {
  const invalidate = useInvalidateQuests();
  return useMutation({
    mutationFn: ({
      questId,
      proof,
    }: {
      questId: string;
      proof: string | null;
    }) =>
      fetchJson<{ submission: QuestSubmission }>(
        `/api/daily-quests/${questId}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ proof_text: proof }),
        },
      ),
    onSuccess: invalidate,
  });
}

export function useRedeemReward() {
  const invalidate = useInvalidateQuests();
  return useMutation({
    mutationFn: ({
      rewardId,
      note,
      requestKey,
    }: {
      rewardId: string;
      note: string | null;
      requestKey: string;
    }) =>
      fetchJson<{ redemption: RewardRedemption }>(
        `/api/rewards/${rewardId}/redeem`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ member_note: note, request_key: requestKey }),
        },
      ),
    onSuccess: invalidate,
  });
}

export function useCancelRedemption() {
  const invalidate = useInvalidateQuests();
  return useMutation({
    mutationFn: ({ redemptionId }: { redemptionId: string }) =>
      fetchJson<{ redemption: RewardRedemption }>(
        `/api/redemptions/${redemptionId}`,
        { method: "DELETE" },
      ),
    onSuccess: invalidate,
  });
}
