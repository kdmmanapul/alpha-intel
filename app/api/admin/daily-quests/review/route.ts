import { NextRequest, NextResponse } from "next/server";
import {
  getQuestRequestContext,
  getQuestUserDirectory,
  isQuestAdmin,
} from "@/lib/server/dailyQuest";
import { questReviewSchema } from "@/lib/validations/dailyQuest";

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
  if (parsed.data.status === "accepted") {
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
