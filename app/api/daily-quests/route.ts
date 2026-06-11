import { NextResponse } from "next/server";
import {
  getEffectiveStreak,
  getManilaDate,
  getQuestRequestContext,
  isQuestOpen,
} from "@/lib/server/dailyQuest";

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
    return {
      ...quest,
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
