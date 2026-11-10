import { NextRequest, NextResponse } from "next/server";
import { getQuestRequestContext, isQuestAdmin } from "@/lib/server/dailyQuest";
import { milestoneSchema } from "@/lib/validations/dailyQuest";

export async function GET() {
  const { admin, role } = await getQuestRequestContext();
  if (!admin || !isQuestAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const { data, error } = await admin.from("streak_milestones").select("*").order("days");
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json(data ?? []);
}
export async function POST(request: NextRequest) {
  const { admin, user, role } = await getQuestRequestContext();
  if (!admin || !user || !isQuestAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = milestoneSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const { id, ...payload } = parsed.data;
  const result = id ? await admin.from("streak_milestones").update({ ...payload, updated_at: new Date().toISOString() }).eq("id", id).select().single() : await admin.from("streak_milestones").insert({ ...payload, created_by: user.id }).select().single();
  return result.error ? NextResponse.json({ error: result.error.message }, { status: 500 }) : NextResponse.json(result.data, { status: id ? 200 : 201 });
}

