import { NextRequest, NextResponse } from "next/server";
import { getQuestRequestContext, isQuestAdmin } from "@/lib/server/dailyQuest";
import { questFormSchema } from "@/lib/validations/dailyQuest";
import { describeWriteError } from "@/lib/server/dbErrors";
import { socialQuestPointCapError } from "@/lib/constants/socialEngagement";

export async function GET() {
  const { admin, role } = await getQuestRequestContext();
  if (!admin || !isQuestAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const { data, error } = await admin.from("daily_quests").select("*, submissions:quest_submissions(id,status)").order("sort_order").order("created_at", { ascending: false });
  if (error) {
    const described = describeWriteError(error, "quest");
    return NextResponse.json({ error: described.message }, { status: described.status });
  }
  return NextResponse.json((data ?? []).map((quest) => ({
    ...quest,
    submission_count: quest.submissions?.length ?? 0,
    pending_count: quest.submissions?.filter((item: { status: string }) => item.status === "pending_review").length ?? 0,
    locked: Boolean(quest.submissions?.length),
    submissions: undefined,
  })));
}

export async function POST(request: NextRequest) {
  const { admin, user, role } = await getQuestRequestContext();
  if (!admin || !user || !isQuestAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = questFormSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const data = parsed.data;
  // The schema enforces this too; checked again here so the write path itself
  // can never store an over-cap social quest (App Store 3.2.2 / Meta rules).
  const capError = socialQuestPointCapError(data);
  if (capError) return NextResponse.json({ error: capError }, { status: 400 });
  // Socially verified quests collect no member proof: the platform confirms
  // the action instead, so proof_type/label stay null alongside instant.
  const isSocial = data.proof_mode === "social_verified";
  const collectsProof = !["instant", "social_verified"].includes(data.proof_mode);
  const { data: quest, error } = await admin.from("daily_quests").insert({
    title: data.title, description: data.description, instructions: data.instructions, action_url: data.action_url || null,
    points: data.points, quest_type: data.quest_type, eligibility: data.eligibility, proof_mode: data.proof_mode,
    proof_type: collectsProof ? data.proof_type : null,
    proof_label: collectsProof ? data.proof_label : null,
    auto_check_config: data.proof_mode === "auto_check" ? data.auto_check_config : {},
    category: data.category, icon: data.icon, max_completions: data.max_completions ?? null,
    status: data.status, starts_at: data.quest_type === "one_time" ? data.starts_at : null,
    social_platform: isSocial ? data.social_platform ?? null : null,
    target_post_id: isSocial ? data.target_post_id ?? null : null,
    target_post_url: isSocial ? data.target_post_url || null : null,
    engagement_kind: isSocial ? data.engagement_kind ?? null : null,
    ends_at: data.quest_type === "one_time" ? data.ends_at : null, sort_order: data.sort_order, created_by: user.id,
  }).select().single();
  if (error) {
    const described = describeWriteError(error, "quest");
    return NextResponse.json({ error: described.message }, { status: described.status });
  }
  return NextResponse.json(quest, { status: 201 });
}

