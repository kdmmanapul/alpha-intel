"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  FiAward,
  FiCheck,
  FiEdit2,
  FiGift,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiStar,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import TargetPostPicker from "@/app/components/admin/meta/TargetPostPicker";
import {
  isSocialEngagementQuest,
  SOCIAL_QUEST_MAX_POINTS,
} from "@/lib/constants/socialEngagement";
import type {
  DailyQuest,
  PointTransaction,
  QuestFormData,
  QuestReward,
  QuestSubmission,
  RewardRedemption,
  StreakMilestone,
} from "@/lib/types/dailyQuest";

type AdminQuest = DailyQuest & {
  pending_count: number;
  submission_count: number;
  locked: boolean;
};
type MemberAccount = {
  user_id: string;
  balance: number;
  lifetime_earned: number;
  profile?: { display_name?: string; email?: string };
  streak?: { current_streak: number; longest_streak: number } | null;
};
type Tab = "quests" | "reviews" | "rewards" | "redemptions" | "members";
const sectionKeysForTab: Record<Tab, string[]> = {
  quests: ["quests", "milestones"],
  reviews: ["reviews"],
  rewards: ["rewards"],
  redemptions: ["redemptions"],
  members: ["members"],
};
const emptyQuest: QuestFormData = {
  title: "",
  description: "",
  instructions: "",
  action_url: "",
  points: 10,
  quest_type: "daily",
  eligibility: "verified_discord",
  proof_mode: "manual_review",
  proof_type: "url",
  proof_label: "Public post URL",
  auto_check_config: { hosts: [], contains: "", answers: [] },
  category: "",
  icon: "",
  max_completions: null,
  status: "draft",
  starts_at: null,
  ends_at: null,
  sort_order: 0,
  social_platform: null,
  target_post_id: null,
  target_post_url: null,
  engagement_kind: null,
};
const emptyReward = {
  title: "",
  description: "",
  image_url: "",
  point_cost: 100,
  stock_quantity: null as number | null,
  fulfillment_instructions: "",
  status: "draft",
  sort_order: 0,
};
const fieldClass =
  "ticket-body h-10 w-full rounded-[6px] border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] px-3 text-[13px] text-[var(--ticket-ink)] outline-none transition-colors placeholder:text-[var(--ticket-ink-faint)] focus:border-[var(--ticket-edge-strong)] disabled:opacity-50";
const selectClass = `${fieldClass} admin-select`;
const areaClass = `${fieldClass} min-h-24 py-2.5 leading-relaxed`;

async function fetchJson(url: string) {
  const response = await fetch(url, { cache: "no-store" });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || `Unable to load ${url}`);
  return body;
}

function toLocalDateTimeInput(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function AdminDailyQuestsPage() {
  const { isAdmin, loading: authLoading } = useAuthContext();
  const [tab, setTab] = useState<Tab>("quests");
  const [quests, setQuests] = useState<AdminQuest[]>([]);
  const [submissions, setSubmissions] = useState<QuestSubmission[]>([]);
  const [rewards, setRewards] = useState<QuestReward[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [members, setMembers] = useState<MemberAccount[]>([]);
  const [transactions, setTransactions] = useState<PointTransaction[]>([]);
  const [milestones, setMilestones] = useState<StreakMilestone[]>([]);
  const [questForm, setQuestForm] = useState<QuestFormData>(emptyQuest);
  const [questId, setQuestId] = useState<string | null>(null);
  const [rewardForm, setRewardForm] = useState(emptyReward);
  const [rewardId, setRewardId] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [sectionErrors, setSectionErrors] = useState<Record<string, string>>(
    {},
  );
  const [rejectTarget, setRejectTarget] = useState<QuestSubmission | null>(
    null,
  );
  const [rejectReason, setRejectReason] = useState("");
  const [redemptionTarget, setRedemptionTarget] = useState<{
    item: RewardRedemption;
    status: "approved" | "fulfilled" | "rejected";
  } | null>(null);
  const [redemptionNote, setRedemptionNote] = useState("");
  const [adjustTarget, setAdjustTarget] = useState<MemberAccount | null>(null);
  const [adjustAmount, setAdjustAmount] = useState(0);
  const [adjustReason, setAdjustReason] = useState("");
  const [milestoneOpen, setMilestoneOpen] = useState(false);
  const [milestoneId, setMilestoneId] = useState<string | null>(null);
  const [milestoneDays, setMilestoneDays] = useState(7);
  const [milestonePoints, setMilestonePoints] = useState(50);
  const [milestoneActive, setMilestoneActive] = useState(true);

  const load = useCallback(async () => {
    if (!isAdmin) return;
    const sections = [
      {
        key: "quests",
        url: "/api/admin/daily-quests",
        apply: (data: unknown) => setQuests(data as AdminQuest[]),
      },
      {
        key: "reviews",
        url: "/api/admin/daily-quests/review",
        apply: (data: unknown) => setSubmissions(data as QuestSubmission[]),
      },
      {
        key: "rewards",
        url: "/api/admin/daily-quests/rewards",
        apply: (data: unknown) => setRewards(data as QuestReward[]),
      },
      {
        key: "redemptions",
        url: "/api/admin/daily-quests/redemptions",
        apply: (data: unknown) => setRedemptions(data as RewardRedemption[]),
      },
      {
        key: "members",
        url: "/api/admin/daily-quests/members",
        apply: (data: unknown) => {
          const payload = data as {
            accounts?: MemberAccount[];
            transactions?: PointTransaction[];
          };
          setMembers(payload.accounts ?? []);
          setTransactions(payload.transactions ?? []);
        },
      },
      {
        key: "milestones",
        url: "/api/admin/daily-quests/milestones",
        apply: (data: unknown) => setMilestones(data as StreakMilestone[]),
      },
    ] as const;
    const results = await Promise.allSettled(
      sections.map((section) => fetchJson(section.url)),
    );
    const failures: Record<string, string> = {};
    results.forEach((result, index) => {
      const section = sections[index];
      if (result.status === "fulfilled") {
        section.apply(result.value);
      } else {
        failures[section.key] =
          result.reason instanceof Error
            ? result.reason.message
            : "Unable to load this section";
      }
    });
    setSectionErrors(failures);
  }, [isAdmin]);
  useEffect(() => {
    void load();
  }, [load]);

  const request = async (url: string, options: RequestInit) => {
    setError("");
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "Request failed");
    return body;
  };
  const saveQuest = async (event: FormEvent) => {
    event.preventDefault();
    setBusy("quest");
    try {
      const body = {
        ...questForm,
        action_url: questForm.action_url || null,
        proof_type:
          questForm.proof_mode === "instant" ? null : questForm.proof_type,
        proof_label:
          questForm.proof_mode === "instant" ? null : questForm.proof_label,
        auto_check_config:
          questForm.proof_mode === "auto_check"
            ? {
                hosts: questForm.auto_check_config?.hosts ?? [],
                contains: questForm.auto_check_config?.contains ?? "",
                answers: questForm.auto_check_config?.answers ?? [],
              }
            : { hosts: [], contains: "", answers: [] },
        // Only a socially verified quest carries a Target Post; clearing these
        // otherwise stops a stale post id following a quest that changed mode.
        social_platform:
          questForm.proof_mode === "social_verified"
            ? questForm.social_platform
            : null,
        target_post_id:
          questForm.proof_mode === "social_verified"
            ? questForm.target_post_id
            : null,
        target_post_url:
          questForm.proof_mode === "social_verified"
            ? questForm.target_post_url || null
            : null,
        engagement_kind:
          questForm.proof_mode === "social_verified"
            ? questForm.engagement_kind
            : null,
        starts_at:
          questForm.quest_type === "one_time" && questForm.starts_at
            ? new Date(questForm.starts_at).toISOString()
            : null,
        ends_at:
          questForm.quest_type === "one_time" && questForm.ends_at
            ? new Date(questForm.ends_at).toISOString()
            : null,
      };
      await request(
        questId
          ? `/api/admin/daily-quests/${questId}`
          : "/api/admin/daily-quests",
        { method: questId ? "PATCH" : "POST", body: JSON.stringify(body) },
      );
      setQuestId(null);
      setQuestForm(emptyQuest);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save quest");
    } finally {
      setBusy("");
    }
  };
  const editQuest = (quest: AdminQuest) => {
    setQuestId(quest.id);
    setQuestForm({
      title: quest.title,
      description: quest.description,
      instructions: quest.instructions,
      action_url: quest.action_url,
      points: quest.points,
      quest_type: quest.quest_type,
      eligibility: quest.eligibility,
      proof_mode: quest.proof_mode,
      proof_type: quest.proof_type,
      proof_label: quest.proof_label,
      auto_check_config: {
        hosts: quest.auto_check_config?.hosts ?? [],
        contains: quest.auto_check_config?.contains ?? "",
        answers: quest.auto_check_config?.answers ?? [],
      },
      category: quest.category ?? "",
      icon: quest.icon ?? "",
      max_completions: quest.max_completions ?? null,
      status: quest.status,
      starts_at: toLocalDateTimeInput(quest.starts_at),
      ends_at: toLocalDateTimeInput(quest.ends_at),
      sort_order: quest.sort_order,
      social_platform: quest.social_platform ?? null,
      target_post_id: quest.target_post_id ?? null,
      target_post_url: quest.target_post_url ?? null,
      engagement_kind: quest.engagement_kind ?? null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const review = async (
    item: QuestSubmission,
    status: "accepted" | "rejected",
    rejectionReason: string | null = null,
  ) => {
    if (status === "rejected" && !rejectionReason?.trim()) return;
    setBusy(item.id);
    try {
      await request("/api/admin/daily-quests/review", {
        method: "POST",
        body: JSON.stringify({
          submission_id: item.id,
          status,
          rejection_reason: rejectionReason,
        }),
      });
      setRejectTarget(null);
      setRejectReason("");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Review failed");
    } finally {
      setBusy("");
    }
  };
  const saveReward = async (event: FormEvent) => {
    event.preventDefault();
    setBusy("reward");
    try {
      await request(
        rewardId
          ? `/api/admin/daily-quests/rewards/${rewardId}`
          : "/api/admin/daily-quests/rewards",
        {
          method: rewardId ? "PATCH" : "POST",
          body: JSON.stringify({
            ...rewardForm,
            image_url: rewardForm.image_url || null,
          }),
        },
      );
      setRewardId(null);
      setRewardForm(emptyReward);
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save reward",
      );
    } finally {
      setBusy("");
    }
  };
  const editReward = (reward: QuestReward) => {
    setRewardId(reward.id);
    setRewardForm({
      title: reward.title,
      description: reward.description,
      image_url: reward.image_url ?? "",
      point_cost: reward.point_cost,
      stock_quantity: reward.stock_quantity,
      fulfillment_instructions: reward.fulfillment_instructions,
      status: reward.status,
      sort_order: reward.sort_order,
    });
  };
  const processRedemption = async () => {
    if (
      !redemptionTarget ||
      (redemptionTarget.status === "rejected" && !redemptionNote.trim())
    )
      return;
    const { item, status } = redemptionTarget;
    setBusy(item.id);
    try {
      await request("/api/admin/daily-quests/redemptions", {
        method: "PATCH",
        body: JSON.stringify({
          id: item.id,
          status,
          admin_note: redemptionNote || null,
        }),
      });
      setRedemptionTarget(null);
      setRedemptionNote("");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update redemption",
      );
    } finally {
      setBusy("");
    }
  };
  const adjust = async () => {
    if (
      !adjustTarget ||
      !Number.isInteger(adjustAmount) ||
      adjustAmount === 0 ||
      !adjustReason.trim()
    )
      return;
    setBusy(adjustTarget.user_id);
    try {
      await request("/api/admin/daily-quests/members", {
        method: "POST",
        body: JSON.stringify({
          user_id: adjustTarget.user_id,
          amount: adjustAmount,
          reason: adjustReason,
        }),
      });
      setAdjustTarget(null);
      setAdjustAmount(0);
      setAdjustReason("");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Adjustment failed");
    } finally {
      setBusy("");
    }
  };
  const saveMilestone = async () => {
    if (!Number.isInteger(milestoneDays) || !Number.isInteger(milestonePoints))
      return;
    try {
      await request("/api/admin/daily-quests/milestones", {
        method: "POST",
        body: JSON.stringify({
          ...(milestoneId ? { id: milestoneId } : {}),
          days: milestoneDays,
          bonus_points: milestonePoints,
          is_active: milestoneActive,
        }),
      });
      setMilestoneOpen(false);
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save milestone",
      );
    }
  };
  const visibleQuests = useMemo(
    () =>
      quests.filter(
        (item) =>
          (filter === "all" || item.status === filter) &&
          item.title.toLowerCase().includes(search.toLowerCase()),
      ),
    [quests, filter, search],
  );
  const visibleReviews = submissions.filter(
    (item) => filter === "all" || item.status === filter,
  );
  if (authLoading)
    return <div className="min-h-screen animate-pulse bg-[var(--color-bg-base)]" />;
  if (!isAdmin)
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--color-bg-base)] px-5 text-center text-[var(--ticket-ink)]">
        <div>
          <FiShield className="mx-auto mb-4 text-4xl text-[var(--ticket-ink-faint)]" />
          <h1 className="ticket-display text-[26px] font-semibold">Admin access required</h1>
          <p className="mt-2 text-sm text-[var(--ticket-ink-soft)]">
            Sign in with an administrator account to manage Daily Quest.
          </p>
        </div>
      </main>
    );

  return (
    <main className="min-h-screen bg-[var(--color-bg-base)] px-4 py-7 text-[var(--ticket-ink)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1320px]">
        <header className="mb-6 flex flex-col gap-4 border-b border-[var(--ticket-rule)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-[var(--ticket-value)]">
              Admin rewards
            </p>
            <h1 className="ticket-display text-[34px] font-bold">Daily Quest</h1>
            <p className="mt-2 text-sm text-[var(--ticket-ink-soft)]">
              Operate quests, proof review, points, rewards, and fulfillment.
            </p>
          </div>
          <button
            onClick={() => void load()}
            className="flex h-10 items-center justify-center gap-2 rounded-md border border-[var(--ticket-rule)] px-4 text-sm"
          >
            <FiRefreshCw /> Refresh
          </button>
        </header>
        {error && (
          <div className="mb-5 flex items-center justify-between rounded-md border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <FiX />
            </button>
          </div>
        )}
        {/* One ledger strip rather than five cards in five arbitrary colours.
            Colour here means "this needs you" — a non-zero queue — and nothing else. */}
        <div className="mb-6 grid grid-cols-2 divide-x divide-y divide-[var(--ticket-rule)] overflow-hidden rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] sm:grid-cols-3 lg:grid-cols-5 lg:divide-y-0">
          {[
            { label: "Quests", value: quests.length, actionable: false },
            {
              label: "Pending proof",
              value: submissions.filter((x) => x.status === "pending_review").length,
              actionable: true,
            },
            { label: "Rewards", value: rewards.length, actionable: false },
            {
              label: "Redemptions",
              value: redemptions.filter((x) => x.status === "pending").length,
              actionable: true,
            },
            { label: "Point members", value: members.length, actionable: false },
          ].map((stat) => {
            const needsAttention = stat.actionable && stat.value > 0;
            return (
              <div key={stat.label} className="px-4 py-3.5">
                <p
                  className={`ticket-data text-[22px] font-semibold leading-none ${
                    needsAttention
                      ? "text-[#FBBF24]"
                      : "text-[var(--ticket-ink)]"
                  }`}
                >
                  {stat.value}
                </p>
                <p className="ticket-eyebrow mt-2 truncate">{stat.label}</p>
              </div>
            );
          })}
        </div>
        <div className="mb-6 overflow-x-auto">
          <div className="flex min-w-max gap-6 border-b border-[var(--ticket-rule)]">
            {(
              [
                "quests",
                "reviews",
                "rewards",
                "redemptions",
                "members",
              ] as Tab[]
            ).map((item) => (
              <button
                key={item}
                onClick={() => {
                  setTab(item);
                  setFilter("all");
                }}
                className={`-mb-px h-10 border-b-2 px-0.5 text-[13px] font-medium capitalize transition-colors ${
                  tab === item
                    ? "border-[var(--ticket-value)] text-[var(--ticket-value)]"
                    : "border-transparent text-[var(--ticket-ink-faint)] hover:text-[var(--ticket-ink)]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        {sectionKeysForTab[tab]
          .map((key) => sectionErrors[key])
          .filter(Boolean)
          .map((message) => (
            <div
              key={message}
              className="mb-5 flex items-center justify-between rounded-md border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm text-amber-200"
            >
              <span>This section failed to load: {message}</span>
              <button onClick={() => void load()}>
                <FiRefreshCw />
              </button>
            </div>
          ))}
        {tab === "quests" && (
          <div className="grid gap-6 xl:grid-cols-[400px_1fr]">
            <QuestEditor
              form={questForm}
              setForm={setQuestForm}
              editing={Boolean(questId)}
              locked={Boolean(
                questId && quests.find((q) => q.id === questId)?.locked,
              )}
              busy={busy === "quest"}
              onSubmit={saveQuest}
              onCancel={() => {
                setQuestId(null);
                setQuestForm(emptyQuest);
              }}
              milestones={milestones}
              onMilestone={(target) => {
                setMilestoneId(target?.id ?? null);
                setMilestoneDays(target?.days ?? 7);
                setMilestonePoints(target?.bonus_points ?? 50);
                setMilestoneActive(target?.is_active ?? true);
                setMilestoneOpen(true);
              }}
            />
            <section>
              <Toolbar
                filter={filter}
                setFilter={setFilter}
                search={search}
                setSearch={setSearch}
                filters={["all", "draft", "published", "archived"]}
              />
              <div className="divide-y divide-[var(--ticket-rule)] overflow-hidden rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)]">
                {visibleQuests.length ? (
                  visibleQuests.map((quest) => (
                    <div
                      key={quest.id}
                      className="grid gap-3 p-4 lg:grid-cols-[1fr_100px_120px_36px] lg:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-semibold">{quest.title}</h2>
                          {quest.locked && (
                            <FiShield className="text-xs text-[var(--ticket-ink-faint)]" />
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[var(--ticket-ink-soft)]">
                          {quest.points} points /{" "}
                          {quest.quest_type.replace("_", " ")} /{" "}
                          {quest.submission_count} submissions
                        </p>
                      </div>
                      <span className="text-xs capitalize text-[var(--ticket-value)]">
                        {quest.status}
                      </span>
                      <span className="text-xs text-[#FBBF24]">
                        {quest.pending_count} pending
                      </span>
                      <button
                        onClick={() => editQuest(quest)}
                        className="text-[var(--ticket-ink-soft)]"
                        aria-label="Edit quest"
                      >
                        <FiEdit2 />
                      </button>
                    </div>
                  ))
                ) : (
                  <Empty />
                )}
              </div>
            </section>
          </div>
        )}
        {tab === "reviews" && (
          <section>
            <Toolbar
              filter={filter}
              setFilter={setFilter}
              search={search}
              setSearch={setSearch}
              filters={["all", "pending_review", "accepted", "rejected"]}
              hideSearch
            />
            <div className="grid gap-4 lg:grid-cols-2">
              {visibleReviews.length ? (
                visibleReviews.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-5"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-semibold">{item.quest?.title}</h2>
                        <p className="mt-1 text-xs text-[var(--ticket-ink-soft)]">
                          {item.member?.display_name ||
                            `Member ${item.user_id.slice(0, 8)}`}{" "}
                          / {item.occurrence_date}
                        </p>
                        {(item.member?.discord_name || item.member?.email) && (
                          <p className="mt-1 text-xs text-[var(--ticket-ink-faint)]">
                            {item.member.discord_name || item.member.email}
                          </p>
                        )}
                      </div>
                      <span className="text-xs capitalize text-[#FBBF24]">
                        {item.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="break-all rounded-md bg-black/20 p-3 text-sm leading-6 text-[var(--ticket-ink-soft)]">
                      {item.proof_text || "Self-confirmed"}
                    </p>
                    {item.rejection_reason && (
                      <p className="mt-3 text-xs text-red-300">
                        {item.rejection_reason}
                      </p>
                    )}
                    {item.status === "pending_review" && (
                      <div className="mt-4 flex gap-2">
                        <button
                          disabled={busy === item.id}
                          onClick={() => void review(item, "accepted")}
                          className="flex h-9 flex-1 items-center justify-center gap-2 rounded-md bg-[var(--ticket-value-dim)] text-sm font-semibold text-[var(--ticket-value)]"
                        >
                          <FiCheck /> Approve
                        </button>
                        <button
                          disabled={busy === item.id}
                          onClick={() => {
                            setRejectTarget(item);
                            setRejectReason("");
                          }}
                          className="flex h-9 flex-1 items-center justify-center gap-2 rounded-md bg-red-400/10 text-sm font-semibold text-red-300"
                        >
                          <FiX /> Reject
                        </button>
                      </div>
                    )}
                  </article>
                ))
              ) : (
                <Empty />
              )}
            </div>
          </section>
        )}
        {tab === "rewards" && (
          <div className="grid gap-6 xl:grid-cols-[400px_1fr]">
            <RewardEditor
              form={rewardForm}
              setForm={setRewardForm}
              editing={Boolean(rewardId)}
              busy={busy === "reward"}
              onSubmit={saveReward}
              onCancel={() => {
                setRewardId(null);
                setRewardForm(emptyReward);
              }}
            />
            <section>
              <div className="grid gap-4 md:grid-cols-2">
                {rewards.length ? (
                  rewards.map((reward) => (
                    <article
                      key={reward.id}
                      className="rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h2 className="font-semibold">{reward.title}</h2>
                          <p className="mt-1 text-xs text-[var(--ticket-ink-soft)]">
                            {reward.point_cost} points /{" "}
                            {reward.stock_quantity === null
                              ? "unlimited"
                              : `${reward.stock_quantity} stock`}
                          </p>
                        </div>
                        <button
                          onClick={() => editReward(reward)}
                          className="text-[var(--ticket-ink-soft)]"
                        >
                          <FiEdit2 />
                        </button>
                      </div>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--ticket-ink-soft)]">
                        {reward.description}
                      </p>
                      <span className="mt-4 inline-block text-xs capitalize text-[var(--ticket-value)]">
                        {reward.status}
                      </span>
                    </article>
                  ))
                ) : (
                  <Empty />
                )}
              </div>
            </section>
          </div>
        )}
        {tab === "redemptions" && (
          <section>
            <Toolbar
              filter={filter}
              setFilter={setFilter}
              search={search}
              setSearch={setSearch}
              filters={[
                "all",
                "pending",
                "approved",
                "fulfilled",
                "rejected",
                "cancelled",
              ]}
              hideSearch
            />
            <div className="divide-y divide-[var(--ticket-rule)] overflow-hidden rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)]">
              {redemptions.filter(
                (x) => filter === "all" || x.status === filter,
              ).length ? (
                redemptions
                  .filter((x) => filter === "all" || x.status === filter)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="grid gap-3 p-4 lg:grid-cols-[1fr_150px_260px] lg:items-center"
                    >
                      <div>
                        <h2 className="font-semibold">{item.reward?.title}</h2>
                        <p className="mt-1 text-xs text-[var(--ticket-ink-soft)]">
                          {item.member?.display_name ||
                            `Member ${item.user_id.slice(0, 8)}`}{" "}
                          / {item.point_cost} points /{" "}
                          {new Date(item.requested_at).toLocaleString()}
                        </p>
                        {(item.member?.discord_name || item.member?.email) && (
                          <p className="mt-1 text-xs text-[var(--ticket-ink-faint)]">
                            {item.member.discord_name || item.member.email}
                          </p>
                        )}
                        {item.member_note && (
                          <p className="mt-2 text-xs text-[var(--ticket-ink-soft)]">
                            {item.member_note}
                          </p>
                        )}
                      </div>
                      <span className="text-xs capitalize text-[#FBBF24]">
                        {item.status}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {item.status === "pending" && (
                          <>
                            <Action
                              label="Approve"
                              disabled={busy === item.id}
                              onClick={() => {
                                setRedemptionTarget({
                                  item,
                                  status: "approved",
                                });
                                setRedemptionNote("");
                              }}
                            />
                            <Action
                              label="Reject + refund"
                              danger
                              disabled={busy === item.id}
                              onClick={() => {
                                setRedemptionTarget({
                                  item,
                                  status: "rejected",
                                });
                                setRedemptionNote("");
                              }}
                            />
                          </>
                        )}
                        {item.status === "approved" && (
                          <Action
                            label="Mark fulfilled"
                            disabled={busy === item.id}
                            onClick={() => {
                              setRedemptionTarget({
                                item,
                                status: "fulfilled",
                              });
                              setRedemptionNote("");
                            }}
                          />
                        )}
                      </div>
                    </div>
                  ))
              ) : (
                <Empty />
              )}
            </div>
          </section>
        )}
        {tab === "members" && (
          <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">Member balances</h2>
                <span className="text-xs text-[var(--ticket-ink-soft)]">
                  Manual changes require a reason
                </span>
              </div>
              <div className="divide-y divide-[var(--ticket-rule)] overflow-hidden rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)]">
                {members.length ? (
                  members.map((member, index) => (
                    <div
                      key={member.user_id}
                      className="grid gap-3 p-4 sm:grid-cols-[1fr_100px_110px_90px_auto] sm:items-center"
                    >
                      <div>
                        <p className="font-semibold">
                          {member.profile?.display_name ||
                            `Member ${member.user_id.slice(0, 8)}`}
                        </p>
                        <p className="mt-1 text-xs text-[var(--ticket-ink-soft)]">
                          {member.profile?.email || member.user_id}
                        </p>
                      </div>
                      <div>
                        <p className="font-bold text-[var(--ticket-value)]">
                          {member.balance}
                        </p>
                        <p className="text-[11px] text-[var(--ticket-ink-faint)]">balance</p>
                      </div>
                      <div>
                        <p className="font-bold">{member.lifetime_earned}</p>
                        <p className="text-[11px] text-[var(--ticket-ink-faint)]">
                          lifetime / #{index + 1}
                        </p>
                      </div>
                      <div>
                        <p className="font-bold">
                          {member.streak?.current_streak ?? 0}
                        </p>
                        <p className="text-[11px] text-[var(--ticket-ink-faint)]">
                          streak / best {member.streak?.longest_streak ?? 0}
                        </p>
                      </div>
                      <button
                        disabled={busy === member.user_id}
                        onClick={() => {
                          setAdjustTarget(member);
                          setAdjustAmount(0);
                          setAdjustReason("");
                        }}
                        className="h-9 rounded-md border border-[var(--ticket-rule)] px-3 text-xs"
                      >
                        Adjust
                      </button>
                    </div>
                  ))
                ) : (
                  <Empty />
                )}
              </div>
            </section>
            <section>
              <h2 className="mb-4 text-lg font-bold">Recent ledger</h2>
              <div className="divide-y divide-[var(--ticket-rule)] overflow-hidden rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)]">
                {transactions.slice(0, 40).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm">
                        {item.reason || item.transaction_type}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--ticket-ink-faint)]">
                        {item.user_id?.slice(0, 8) ||
                          item.user_reference_hash?.slice(0, 8) ||
                          "deleted"}{" "}
                        / {new Date(item.created_at).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`font-bold ${item.amount > 0 ? "text-[var(--ticket-value)]" : "text-[#F87171]"}`}
                    >
                      {item.amount > 0 ? "+" : ""}
                      {item.amount}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
      {rejectTarget && (
        <AdminDialog
          title="Reject quest proof"
          onClose={() => !busy && setRejectTarget(null)}
        >
          <p className="text-sm text-[var(--ticket-ink-soft)]">
            Give the member a clear reason so they can correct and resubmit
            their proof.
          </p>
          <textarea
            autoFocus
            required
            value={rejectReason}
            onChange={(event) => setRejectReason(event.target.value)}
            className={areaClass}
            placeholder="What needs to be corrected?"
          />
          <button
            disabled={!rejectReason.trim() || busy === rejectTarget.id}
            onClick={() => void review(rejectTarget, "rejected", rejectReason)}
            className="h-10 w-full rounded-md bg-red-400 font-semibold text-[#090B09] disabled:opacity-50"
          >
            {busy === rejectTarget.id ? "Rejecting..." : "Reject proof"}
          </button>
        </AdminDialog>
      )}
      {redemptionTarget && (
        <AdminDialog
          title={
            redemptionTarget.status === "fulfilled"
              ? "Mark reward fulfilled"
              : `${redemptionTarget.status === "rejected" ? "Reject" : "Approve"} redemption`
          }
          onClose={() => !busy && setRedemptionTarget(null)}
        >
          <p className="text-sm text-[var(--ticket-ink-soft)]">
            {redemptionTarget.item.reward?.title} for{" "}
            {redemptionTarget.item.member?.display_name ||
              `Member ${redemptionTarget.item.user_id.slice(0, 8)}`}
          </p>
          <textarea
            autoFocus
            required={redemptionTarget.status === "rejected"}
            value={redemptionNote}
            onChange={(event) => setRedemptionNote(event.target.value)}
            className={areaClass}
            placeholder={
              redemptionTarget.status === "rejected"
                ? "Reason for rejection and refund"
                : "Optional fulfillment note"
            }
          />
          <button
            disabled={
              busy === redemptionTarget.item.id ||
              (redemptionTarget.status === "rejected" && !redemptionNote.trim())
            }
            onClick={() => void processRedemption()}
            className="h-10 w-full rounded-md bg-[var(--ticket-value)] font-semibold text-[#090B09] disabled:opacity-50"
          >
            {busy === redemptionTarget.item.id
              ? "Saving..."
              : "Confirm status change"}
          </button>
        </AdminDialog>
      )}
      {adjustTarget && (
        <AdminDialog
          title="Adjust member points"
          onClose={() => !busy && setAdjustTarget(null)}
        >
          <p className="text-sm text-[var(--ticket-ink-soft)]">
            Current balance: {adjustTarget.balance}. Use a negative amount to
            deduct points.
          </p>
          <Field label="Point amount">
            <input
              autoFocus
              type="number"
              step="1"
              value={adjustAmount}
              onChange={(event) => setAdjustAmount(Number(event.target.value))}
              className={fieldClass}
            />
          </Field>
          <Field label="Audit reason">
            <textarea
              required
              value={adjustReason}
              onChange={(event) => setAdjustReason(event.target.value)}
              className={areaClass}
            />
          </Field>
          <button
            disabled={
              busy === adjustTarget.user_id ||
              !Number.isInteger(adjustAmount) ||
              adjustAmount === 0 ||
              !adjustReason.trim()
            }
            onClick={() => void adjust()}
            className="h-10 w-full rounded-md bg-[var(--ticket-value)] font-semibold text-[#090B09] disabled:opacity-50"
          >
            {busy === adjustTarget.user_id ? "Applying..." : "Apply adjustment"}
          </button>
        </AdminDialog>
      )}
      {milestoneOpen && (
        <AdminDialog
          title={milestoneId ? "Edit streak milestone" : "Add streak milestone"}
          onClose={() => setMilestoneOpen(false)}
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="Streak days">
              <input
                autoFocus
                type="number"
                min="1"
                step="1"
                value={milestoneDays}
                onChange={(event) =>
                  setMilestoneDays(Number(event.target.value))
                }
                className={fieldClass}
              />
            </Field>
            <Field label="Bonus points">
              <input
                type="number"
                min="1"
                step="1"
                value={milestonePoints}
                onChange={(event) =>
                  setMilestonePoints(Number(event.target.value))
                }
                className={fieldClass}
              />
            </Field>
          </div>
          {milestoneId && (
            <label className="flex items-center gap-2 text-sm text-[var(--ticket-ink-soft)]">
              <input
                type="checkbox"
                checked={milestoneActive}
                onChange={(event) => setMilestoneActive(event.target.checked)}
                className="h-4 w-4 accent-[#A2FE00]"
              />
              Active — pays its bonus when a run reaches {milestoneDays} days
            </label>
          )}
          <button
            disabled={milestoneDays < 1 || milestonePoints < 1}
            onClick={() => void saveMilestone()}
            className="h-10 w-full rounded-md bg-[var(--ticket-value)] font-semibold text-[#090B09] disabled:opacity-50"
          >
            {milestoneId ? "Update milestone" : "Save milestone"}
          </button>
        </AdminDialog>
      )}
    </main>
  );
}

function QuestEditor({
  form,
  setForm,
  editing,
  locked,
  busy,
  onSubmit,
  onCancel,
  milestones,
  onMilestone,
}: {
  form: QuestFormData;
  setForm: (form: QuestFormData) => void;
  editing: boolean;
  locked: boolean;
  busy: boolean;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
  milestones: StreakMilestone[];
  onMilestone: (target: StreakMilestone | null) => void;
}) {
  const field = <K extends keyof QuestFormData>(
    key: K,
    value: QuestFormData[K],
  ) => setForm({ ...form, [key]: value });
  // Several keys in one update: calling `field` repeatedly in one handler
  // spreads the same stale `form` each time, so only the last key would stick.
  const fields = (patch: Partial<QuestFormData>) => setForm({ ...form, ...patch });
  const isSocialQuest = isSocialEngagementQuest(form);
  // Archiving is exempt from the cap so legacy over-cap quests can be retired.
  const socialCapApplies = isSocialQuest && form.status !== "archived";
  const overSocialCap = socialCapApplies && form.points > SOCIAL_QUEST_MAX_POINTS;
  return (
    <div className="space-y-5">
      <form
        onSubmit={onSubmit}
        className="rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-5"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">
            {editing ? "Edit quest" : "Create quest"}
          </h2>
          {editing && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-[var(--ticket-ink-soft)]"
            >
              Cancel
            </button>
          )}
        </div>
        <div className="space-y-4">
          <Field label="Title">
            <input
              required
              value={form.title}
              onChange={(e) => field("title", e.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field label="Description">
            <textarea
              value={form.description}
              onChange={(e) => field("description", e.target.value)}
              className={areaClass}
            />
          </Field>
          <Field label="Instructions">
            <textarea
              value={form.instructions}
              onChange={(e) => field("instructions", e.target.value)}
              className={areaClass}
            />
          </Field>
          <Field label="Action URL">
            <input
              disabled={locked}
              type="url"
              value={form.action_url ?? ""}
              onChange={(e) => field("action_url", e.target.value)}
              className={fieldClass}
              placeholder="https://..."
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Points"
              hint={
                isSocialQuest
                  ? overSocialCap
                    ? `Over the ${SOCIAL_QUEST_MAX_POINTS}-point social cap`
                    : `Social quests: max ${SOCIAL_QUEST_MAX_POINTS}`
                  : undefined
              }
            >
              <input
                disabled={locked}
                type="number"
                min="1"
                max={socialCapApplies ? SOCIAL_QUEST_MAX_POINTS : undefined}
                aria-invalid={overSocialCap || undefined}
                value={form.points}
                onChange={(e) => field("points", Number(e.target.value))}
                className={fieldClass}
              />
            </Field>
            <Field label="Sort">
              <input
                type="number"
                min="0"
                value={form.sort_order}
                onChange={(e) => field("sort_order", Number(e.target.value))}
                className={fieldClass}
              />
            </Field>
            <Field label="Type">
              <select
                disabled={locked}
                value={form.quest_type}
                onChange={(e) =>
                  field(
                    "quest_type",
                    e.target.value as QuestFormData["quest_type"],
                  )
                }
                className={selectClass}
              >
                <option value="daily">Daily</option>
                <option value="one_time">One-time</option>
                <option value="engagement">Engagement (per post)</option>
              </select>
            </Field>
            <Field label="Eligibility">
              <select
                disabled={locked}
                value={form.eligibility}
                onChange={(e) =>
                  field(
                    "eligibility",
                    e.target.value as QuestFormData["eligibility"],
                  )
                }
                className={selectClass}
              >
                <option value="verified_discord">Verified Discord</option>
                <option value="signed_in">Signed in</option>
              </select>
            </Field>
            <Field label="Proof">
              <select
                disabled={locked}
                value={form.proof_mode}
                onChange={(e) =>
                  field(
                    "proof_mode",
                    e.target.value as QuestFormData["proof_mode"],
                  )
                }
                className={selectClass}
              >
                <option value="manual_review">Manual review</option>
                <option value="auto_check">Auto check</option>
                <option value="instant">Instant</option>
                <option value="social_verified">Social verified</option>
              </select>
            </Field>
            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) =>
                  field("status", e.target.value as QuestFormData["status"])
                }
                className={selectClass}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </Field>
          </div>
          {isSocialQuest && (
            <div
              className={`rounded-md border p-4 text-xs leading-5 ${
                overSocialCap
                  ? "border-[var(--ticket-void)] text-[var(--ticket-void)]"
                  : "border-[var(--ticket-edge)] text-[var(--ticket-ink-soft)]"
              }`}
            >
              <strong className="mb-1 block text-[var(--ticket-ink)]">
                Social quest rules (App Store &amp; Meta)
              </strong>
              <ul className="list-disc space-y-0.5 pl-4">
                <li>
                  At most {SOCIAL_QUEST_MAX_POINTS} points — a thank-you, not a
                  prize. The server rejects anything higher.
                </li>
                <li>
                  Word it as engaging with us: &ldquo;Join the conversation on
                  Instagram&rdquo;, &ldquo;Comment on our latest post&rdquo;.
                </li>
                <li>
                  Never &ldquo;share / repost to earn&rdquo;, &ldquo;share to your
                  Timeline to enter&rdquo; or &ldquo;share for extra entries&rdquo;.
                </li>
                <li>Never ask members to tag or invite friends.</li>
              </ul>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="Category" hint="Optional">
              <input
                value={form.category ?? ""}
                onChange={(e) => field("category", e.target.value)}
                placeholder="Social, Trading..."
                className={fieldClass}
              />
            </Field>
            <Field label="Icon" hint="A single emoji">
              <input
                value={form.icon ?? ""}
                onChange={(e) => field("icon", e.target.value)}
                placeholder="🔥"
                className={fieldClass}
              />
            </Field>
            <Field label="Max completions" hint="Blank = unlimited">
              <input
                type="number"
                min={1}
                value={form.max_completions ?? ""}
                onChange={(e) =>
                  field(
                    "max_completions",
                    e.target.value ? Number(e.target.value) : null,
                  )
                }
                placeholder="∞"
                className={fieldClass}
              />
            </Field>
          </div>
          {form.proof_mode !== "instant" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Proof type">
                <select
                  disabled={locked}
                  value={form.proof_type ?? "url"}
                  onChange={(e) =>
                    field("proof_type", e.target.value as "text" | "url")
                  }
                  className={selectClass}
                >
                  <option value="url">URL</option>
                  <option value="text">Text</option>
                </select>
              </Field>
              <Field label="Proof label">
                <input
                  disabled={locked}
                  value={form.proof_label ?? ""}
                  onChange={(e) => field("proof_label", e.target.value)}
                  className={fieldClass}
                />
              </Field>
            </div>
          )}
          {form.proof_mode === "social_verified" && (
            <div className="col-span-full grid gap-3 rounded-md border border-[var(--ticket-edge)] bg-[var(--ticket-value)]/[0.03] p-4 md:grid-cols-2">
              <p className="col-span-full text-xs leading-5 text-[var(--ticket-ink-soft)]">
                Facebook and Instagram confirm these themselves — members earn
                without submitting anything. Set the quest type to Engagement so it
                reopens each time you point it at a new post.
                <strong className="mt-1.5 block text-[var(--ticket-value)]">
                  Only our own posts can be verified.
                </strong>
                For a partner&apos;s or KOL&apos;s post use Manual review or Auto
                check instead — a verified quest aimed at someone else&apos;s post
                will never credit anyone.
              </p>
              <Field label="Platform">
                <select
                  disabled={locked}
                  value={form.social_platform ?? ""}
                  onChange={(e) => {
                    const platform = (e.target.value ||
                      null) as QuestFormData["social_platform"];
                    // Switching platform invalidates the post and, on Facebook,
                    // the tagged-repost action Meta will not report.
                    fields({
                      social_platform: platform,
                      target_post_id: null,
                      target_post_url: null,
                      ...(platform === "facebook" && form.engagement_kind === "tagged_repost"
                        ? { engagement_kind: "comment" as const }
                        : {}),
                    });
                  }}
                  className={selectClass}
                >
                  <option value="">Choose…</option>
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                </select>
              </Field>
              <Field label="Action">
                <select
                  disabled={locked}
                  value={form.engagement_kind ?? ""}
                  onChange={(e) =>
                    field(
                      "engagement_kind",
                      (e.target.value || null) as QuestFormData["engagement_kind"],
                    )
                  }
                  className={selectClass}
                >
                  <option value="">Choose…</option>
                  <option value="comment">Comment on the post</option>
                  {form.social_platform === "instagram" && (
                    <option value="tagged_repost">Mention us in their own post</option>
                  )}
                </select>
              </Field>
              {form.engagement_kind === "tagged_repost" && (
                <p className="col-span-full text-xs leading-5 text-[var(--ticket-ink-soft)]">
                  Instagram tells us that a member mentioned @us, but not which of
                  our posts inspired it. Any new post mentioning us credits every
                  open &ldquo;mention&rdquo; quest once per target post — so keep
                  one open at a time.
                </p>
              )}
              <div className="col-span-full">
                <p className="mb-1.5 text-xs font-medium text-[var(--ticket-ink-soft)]">Target post</p>
                <TargetPostPicker
                  platform={form.social_platform ?? null}
                  value={form.target_post_id ?? null}
                  onSelect={(post) =>
                    fields({ target_post_id: post.id, target_post_url: post.url })
                  }
                />
              </div>
            </div>
          )}
          {form.proof_mode === "auto_check" && (
            <div className="space-y-3 rounded-md border border-[var(--ticket-edge)] bg-[var(--ticket-value)]/[0.03] p-3">
              <p className="text-xs leading-5 text-[var(--ticket-ink-soft)]">
                Submissions are verified automatically and points awarded instantly
                when every rule you set passes. Leave a rule blank to skip it.
              </p>
              <Field label="Allowed link hosts" hint="Comma-separated">
                <input
                  disabled={locked}
                  value={(form.auto_check_config?.hosts ?? []).join(", ")}
                  onChange={(e) =>
                    field("auto_check_config", {
                      ...(form.auto_check_config ?? {}),
                      hosts: e.target.value
                        .split(",")
                        .map((h) => h.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="x.com, twitter.com"
                  className={fieldClass}
                />
              </Field>
              <Field label="Proof must contain" hint="Case-insensitive">
                <input
                  disabled={locked}
                  value={form.auto_check_config?.contains ?? ""}
                  onChange={(e) =>
                    field("auto_check_config", {
                      ...(form.auto_check_config ?? {}),
                      contains: e.target.value,
                    })
                  }
                  placeholder="#AlphaIntel"
                  className={fieldClass}
                />
              </Field>
              <Field label="Accepted answers" hint="Comma-separated, matched exactly">
                <input
                  disabled={locked}
                  value={(form.auto_check_config?.answers ?? []).join(", ")}
                  onChange={(e) =>
                    field("auto_check_config", {
                      ...(form.auto_check_config ?? {}),
                      answers: e.target.value
                        .split(",")
                        .map((a) => a.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="ALPHA2026, alpha 2026"
                  className={fieldClass}
                />
              </Field>
            </div>
          )}
          {form.quest_type === "one_time" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Starts">
                <input
                  disabled={locked}
                  required
                  type="datetime-local"
                  value={form.starts_at ?? ""}
                  onChange={(e) => field("starts_at", e.target.value)}
                  className={fieldClass}
                />
              </Field>
              <Field label="Ends">
                <input
                  disabled={locked}
                  required
                  type="datetime-local"
                  value={form.ends_at ?? ""}
                  onChange={(e) => field("ends_at", e.target.value)}
                  className={fieldClass}
                />
              </Field>
            </div>
          )}
          <button
            disabled={busy}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--ticket-value)] font-semibold text-[#090B09] disabled:opacity-50"
          >
            <FiPlus />
            {busy ? "Saving..." : editing ? "Update quest" : "Create quest"}
          </button>
        </div>
      </form>
      <section className="rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">Streak bonuses</h2>
          <button
            onClick={() => onMilestone(null)}
            className="text-xs font-semibold text-[var(--ticket-value)]"
          >
            Add milestone
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {milestones.map((item) => (
            <button
              key={item.id}
              onClick={() => onMilestone(item)}
              title="Edit milestone"
              className={
                item.is_active
                  ? "rounded bg-white/5 px-2.5 py-1.5 text-xs text-[var(--ticket-ink-soft)] hover:bg-white/10"
                  : "rounded bg-white/5 px-2.5 py-1.5 text-xs text-[var(--ticket-ink-faint)] line-through hover:bg-white/10"
              }
            >
              {item.days} days: +{item.bonus_points}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function RewardEditor({
  form,
  setForm,
  editing,
  busy,
  onSubmit,
  onCancel,
}: {
  form: typeof emptyReward;
  setForm: (form: typeof emptyReward) => void;
  editing: boolean;
  busy: boolean;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
}) {
  const field = <K extends keyof typeof emptyReward>(
    key: K,
    value: (typeof emptyReward)[K],
  ) => setForm({ ...form, [key]: value });
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-5"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold">
          {editing ? "Edit reward" : "Create reward"}
        </h2>
        {editing && (
          <button
            type="button"
            onClick={onCancel}
            className="text-xs text-[var(--ticket-ink-soft)]"
          >
            Cancel
          </button>
        )}
      </div>
      <div className="space-y-4">
        <Field label="Title">
          <input
            required
            value={form.title}
            onChange={(e) => field("title", e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Description">
          <textarea
            value={form.description}
            onChange={(e) => field("description", e.target.value)}
            className={areaClass}
          />
        </Field>
        <Field label="Image URL">
          <input
            type="url"
            value={form.image_url}
            onChange={(e) => field("image_url", e.target.value)}
            className={fieldClass}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Point cost">
            <input
              type="number"
              min="1"
              value={form.point_cost}
              onChange={(e) => field("point_cost", Number(e.target.value))}
              className={fieldClass}
            />
          </Field>
          <Field label="Stock (blank unlimited)">
            <input
              type="number"
              min="0"
              value={form.stock_quantity ?? ""}
              onChange={(e) =>
                field(
                  "stock_quantity",
                  e.target.value === "" ? null : Number(e.target.value),
                )
              }
              className={fieldClass}
            />
          </Field>
          <Field label="Status">
            <select
              value={form.status}
              onChange={(e) =>
                field("status", e.target.value as typeof form.status)
              }
              className={selectClass}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </Field>
          <Field label="Sort">
            <input
              type="number"
              min="0"
              value={form.sort_order}
              onChange={(e) => field("sort_order", Number(e.target.value))}
              className={fieldClass}
            />
          </Field>
        </div>
        <Field label="Fulfillment instructions">
          <textarea
            value={form.fulfillment_instructions}
            onChange={(e) => field("fulfillment_instructions", e.target.value)}
            className={areaClass}
          />
        </Field>
        <button
          disabled={busy}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[var(--ticket-value)] font-semibold text-[#090B09]"
        >
          <FiGift />
          {editing ? "Update reward" : "Create reward"}
        </button>
      </div>
    </form>
  );
}
function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-w-0 flex-col">
      <span className="ticket-body mb-1.5 truncate text-[12px] font-medium leading-4 text-[var(--ticket-ink-soft)]">
        {label}
      </span>
      {children}
      {hint ? (
        <span className="ticket-body mt-1 text-[11px] leading-4 text-[var(--ticket-ink-faint)]">
          {hint}
        </span>
      ) : null}
    </label>
  );
}

/** A titled run of fields. The eyebrow belongs here, not on every input. */
function FormGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-[var(--ticket-rule)] pt-4 first:border-t-0 first:pt-0">
      <h3 className="ticket-eyebrow mb-3">{title}</h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}
function AdminDialog({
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dialog-title"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="admin-dialog-title" className="text-lg font-bold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-md text-[var(--ticket-ink-soft)] hover:bg-white/5"
            aria-label="Close dialog"
          >
            <FiX />
          </button>
        </div>
        <div className="space-y-4">{children}</div>
      </div>
    </div>
  );
}
function Toolbar({
  filter,
  setFilter,
  search,
  setSearch,
  filters,
  hideSearch = false,
}: {
  filter: string;
  setFilter: (value: string) => void;
  search: string;
  setSearch: (value: string) => void;
  filters: string[];
  hideSearch?: boolean;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex max-w-full gap-1 overflow-x-auto rounded-md border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] p-1">
        {filters.map((item) => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`h-8 shrink-0 rounded px-2.5 text-xs capitalize transition-colors ${
              filter === item
                ? "bg-[var(--ticket-value)]/15 text-[var(--ticket-value)]"
                : "text-[var(--ticket-ink-soft)] hover:text-[var(--ticket-ink)]"
            }`}
          >
            {item.replace("_", " ")}
          </button>
        ))}
      </div>
      {!hideSearch && (
        <label className="flex h-9 items-center gap-2 rounded-md border border-[var(--ticket-rule)] bg-white/5 px-3">
          <FiSearch className="text-[var(--ticket-ink-faint)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search"
            className="bg-transparent text-sm outline-none"
          />
        </label>
      )}
    </div>
  );
}
function Action({
  label,
  onClick,
  danger = false,
  disabled = false,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`h-8 rounded-md border px-3 text-xs font-semibold transition-colors disabled:opacity-40 ${
        danger
          ? "border-red-400/30 text-red-300 hover:bg-red-400/10"
          : "border-[var(--ticket-edge-strong)] text-[var(--ticket-value)] hover:bg-[var(--ticket-value-dim)]"
      }`}
    >
      {label}
    </button>
  );
}
function Empty() {
  return (
    <div className="flex min-h-40 items-center justify-center p-5 text-sm text-[var(--ticket-ink-soft)]">
      Nothing in this view.
    </div>
  );
}
