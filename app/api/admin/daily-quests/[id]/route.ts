import { NextRequest, NextResponse } from "next/server";
import { getQuestRequestContext, isQuestAdmin } from "@/lib/server/dailyQuest";
import { questFormSchema } from "@/lib/validations/dailyQuest";
import { describeWriteError } from "@/lib/server/dbErrors";
import { socialQuestPointCapError } from "@/lib/constants/socialEngagement";

interface RouteParams { params: Promise<{ id: string }> }
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, role } = await getQuestRequestContext();
  if (!admin || !isQuestAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = questFormSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  // The schema enforces this too; checked again here so the write path itself
  // can never store an over-cap social quest (App Store 3.2.2 / Meta rules).
  // Archiving is exempt, so a legacy over-cap quest can still be retired.
  const capError = socialQuestPointCapError(parsed.data);
  if (capError) return NextResponse.json({ error: capError }, { status: 400 });
  const [{ data: current }, { count }] = await Promise.all([
    admin.from("daily_quests").select("*").eq("id", id).single(),
    admin.from("quest_submissions").select("id", { count: "exact", head: true }).eq("quest_id", id),
  ]);
  if (!current) return NextResponse.json({ error: "Quest not found" }, { status: 404 });
  const data = parsed.data;
  // Socially verified quests collect no member proof: the platform confirms
  // the action instead, so proof_type/label stay null alongside instant.
  const isSocial = data.proof_mode === "social_verified";
  const collectsProof = !["instant", "social_verified"].includes(data.proof_mode);
  const lockedChange = current.points !== data.points || current.quest_type !== data.quest_type || current.eligibility !== data.eligibility
    || current.proof_mode !== data.proof_mode || current.proof_type !== (collectsProof ? data.proof_type ?? null : null)
    || current.proof_label !== (collectsProof ? data.proof_label ?? null : null)
    || current.starts_at !== (data.quest_type === "one_time" ? data.starts_at ?? null : null)
    || current.ends_at !== (data.quest_type === "one_time" ? data.ends_at ?? null : null)
    || current.action_url !== (data.action_url || null);
  if (count && lockedChange) {
    return NextResponse.json({ error: "Points, schedule, action URL, eligibility, and proof settings are locked after the first submission" }, { status: 409 });
  }
  const { data: quest, error } = await admin.from("daily_quests").update({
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
    ends_at: data.quest_type === "one_time" ? data.ends_at : null, sort_order: data.sort_order, updated_at: new Date().toISOString(),
  }).eq("id", id).select().single();
  if (error) {
    const described = describeWriteError(error, "quest");
    return NextResponse.json({ error: described.message }, { status: described.status });
  }
  return NextResponse.json(quest);
}
