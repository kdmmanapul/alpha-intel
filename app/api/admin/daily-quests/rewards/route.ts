import { NextRequest, NextResponse } from "next/server";
import { getQuestRequestContext, isQuestAdmin } from "@/lib/server/dailyQuest";
import { rewardSchema } from "@/lib/validations/dailyQuest";

export async function GET() {
  const { admin, role } = await getQuestRequestContext();
  if (!admin || !isQuestAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const { data, error } = await admin.from("quest_rewards").select("*").order("sort_order").order("created_at", { ascending: false });
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json(data ?? []);
}
export async function POST(request: NextRequest) {
  const { admin, user, role } = await getQuestRequestContext();
  if (!admin || !user || !isQuestAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = rewardSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const { data, error } = await admin.from("quest_rewards").insert({ ...parsed.data, image_url: parsed.data.image_url || null, stock_quantity: parsed.data.stock_quantity ?? null, created_by: user.id }).select().single();
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json(data, { status: 201 });
}

