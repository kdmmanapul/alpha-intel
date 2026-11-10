import { NextRequest, NextResponse } from "next/server";
import {
  getQuestRequestContext,
  getQuestUserDirectory,
  isQuestAdmin,
} from "@/lib/server/dailyQuest";
import { questReviewSchema } from "@/lib/validations/dailyQuest";
import { isQuestFull } from "@/lib/server/questLimits";

export async function GET() {
  const { admin, role } = await getQuestRequestContext();
  if (!admin || !isQuestAdmin(role))
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 },
    );
  const { data, error } = await admin
    .from("quest_submissions")
    .select("*, quest:daily_quests(*)")
    .order("submitted_at", { ascending: false })
    .limit(250);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  const directory = await getQuestUserDirectory(
    admin,
    (data ?? []).map((item) => item.user_id),
  );
  return NextResponse.json(
    (data ?? []).map((item) => ({
      ...item,
      member: directory.get(item.user_id) ?? null,
    })),
  );
}

export async function POST(request: NextRequest) {
  const { admin, user, role } = await getQuestRequestContext();
  if (!admin || !user || !isQuestAdmin(role))
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 },
    );
  const parsed = questReviewSchema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message },
      { status: 400 },
    );
  const { data: target } = await admin
    .from("quest_submissions")
    .select("user_id")
    .eq("id", parsed.data.submission_id)
    .maybeSingle();
  if (!target)
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  // Points are money-like: an admin must not approve their own proof.
  if (target.user_id === user.id)
    return NextResponse.json(
      { error: "You cannot review your own submission. Ask another admin." },
      { status: 403 },
    );
  if (parsed.data.status === "accepted") {
    // Enforce the completion cap at approval time for reviewed quests.
    const { data: submission } = await admin
      .from("quest_submissions")
      .select("quest_id, status, quest:daily_quests(max_completions)")
      .eq("id", parsed.data.submission_id)
      .maybeSingle();
    // Embedded relation can come back as an object or a single-element array.
    const questRel = submission?.quest as
      | { max_completions?: number | null }
      | { max_completions?: number | null }[]
      | null;
    const maxCompletions = Array.isArray(questRel)
      ? questRel[0]?.max_completions
      : questRel?.max_completions;
    if (
      submission &&
      submission.status !== "accepted" &&
      maxCompletions !== null &&
      maxCompletions !== undefined
    ) {
      const { count: acceptedCount } = await admin
        .from("quest_submissions")
        .select("id", { count: "exact", head: true })
        .eq("quest_id", submission.quest_id)
        .eq("status", "accepted");
      if (isQuestFull(maxCompletions, acceptedCount ?? 0)) {
        return NextResponse.json(
          { error: "This quest is already fully claimed; cannot approve more." },
          { status: 409 },
        );
      }
    }
    const { data, error } = await admin.rpc("award_quest_submission", {
      p_submission_id: parsed.data.submission_id,
      p_reviewer: user.id,
    });
    if (error)
      return NextResponse.json({ error: error.message }, { status: 409 });
    return NextResponse.json(data);
  }
  const { data, error } = await admin
    .from("quest_submissions")
    .update({
      status: "rejected",
      rejection_reason: parsed.data.rejection_reason,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.submission_id)
    .eq("status", "pending_review")
    .select()
    .single();
  if (error)
    return NextResponse.json({ error: error.message }, { status: 409 });
  return NextResponse.json(data);
}
