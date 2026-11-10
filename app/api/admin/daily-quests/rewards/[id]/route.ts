import { NextRequest, NextResponse } from "next/server";
import { getQuestRequestContext, isQuestAdmin } from "@/lib/server/dailyQuest";
import { rewardSchema } from "@/lib/validations/dailyQuest";
interface RouteParams { params: Promise<{ id: string }> }
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params; const { admin, role } = await getQuestRequestContext();
  if (!admin || !isQuestAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = rewardSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const { data, error } = await admin.from("quest_rewards").update({ ...parsed.data, image_url: parsed.data.image_url || null, stock_quantity: parsed.data.stock_quantity ?? null, updated_at: new Date().toISOString() }).eq("id", id).select().single();
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json(data);
}

