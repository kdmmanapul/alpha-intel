import { NextResponse } from "next/server";
import {
  getEffectiveStreak,
  getManilaDate,
  getQuestRequestContext,
  isQuestOpen,
} from "@/lib/server/dailyQuest";
import { remainingCompletions } from "@/lib/server/questLimits";

export async function GET() {
  const { admin, user } = await getQuestRequestContext();
  if (!admin)
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 500 },
    );
  const occurrenceDate = getManilaDate();
  const [{ data: quests, error }, { data: milestones }] = await Promise.all([
    admin
      .from("daily_quests")
      .select("*")
      .eq("status", "published")
      .order("sort_order")
      .order("created_at"),
    admin
      .from("streak_milestones")
      .select("*")
      .eq("is_active", true)
      .order("days"),
  ]);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  const open = (quests ?? []).filter((quest) => isQuestOpen(quest));

  // Accepted-completion counts for capped quests (to show "X spots left").
  const cappedIds = open
    .filter((quest) => quest.max_completions !== null && quest.max_completions !== undefined)
    .map((quest) => quest.id);
  const acceptedByQuest = new Map<string, number>();
  if (cappedIds.length) {
    const { data: acceptedRows } = await admin
      .from("quest_submissions")
      .select("quest_id")
      .eq("status", "accepted")
      .in("quest_id", cappedIds);
    for (const row of acceptedRows ?? []) {
      acceptedByQuest.set(row.quest_id, (acceptedByQuest.get(row.quest_id) ?? 0) + 1);
    }
  }

  let submissions: Array<Record<string, unknown>> = [];
  let account = null;
  let streak = null;
  if (user) {
    const submissionQuery = open.length
      ? admin
          .from("quest_submissions")
          .select("*")
          .eq("user_id", user.id)
          .in(
            "quest_id",
            open.map((quest) => quest.id),
          )
      : Promise.resolve({ data: [], error: null });
    const result = await Promise.all([
      submissionQuery,
      admin
        .from("point_accounts")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
      admin
        .from("member_streaks")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);
    const queryError = result.find((item) => item.error)?.error;
    if (queryError)
      return NextResponse.json({ error: queryError.message }, { status: 500 });
    submissions = result[0].data ?? [];
    account = result[1].data;
    streak = result[2].data;
  }
  const withSubmission = open.map((quest) => {
    const occurrenceKey =
      quest.quest_type === "daily" ? occurrenceDate : "one_time";
    // auto_check_config holds the correct answers / rules — never expose it to
    // members, or they could read the answer straight from the API response.
    const { auto_check_config: _hidden, ...safeQuest } = quest;
    const completionCount = acceptedByQuest.get(quest.id) ?? 0;
    return {
      ...safeQuest,
      completion_count: completionCount,
      remaining: remainingCompletions(quest.max_completions, completionCount),
      submission:
        submissions.find(
          (item) =>
            item.quest_id === quest.id && item.occurrence_key === occurrenceKey,
        ) ?? null,
    };
  });
  const daily = withSubmission.filter((quest) => quest.quest_type === "daily");
  return NextResponse.json({
    occurrence_date: occurrenceDate,
    quests: daily,
    bonus_quests: withSubmission.filter(
      (quest) => quest.quest_type === "one_time",
    ),
    account,
    streak: getEffectiveStreak(streak, occurrenceDate),
    milestones: milestones ?? [],
    completed_today: daily.filter(
      (quest) => quest.submission?.status === "accepted",
    ).length,
    total_today: daily.length,
  });
}
