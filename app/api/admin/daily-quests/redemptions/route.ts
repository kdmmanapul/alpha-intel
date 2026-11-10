import { NextRequest, NextResponse } from "next/server";
import {
  getQuestRequestContext,
  getQuestUserDirectory,
  isQuestAdmin,
} from "@/lib/server/dailyQuest";
import { redemptionUpdateSchema } from "@/lib/validations/dailyQuest";

export async function GET() {
  const { admin, role } = await getQuestRequestContext();
  if (!admin || !isQuestAdmin(role))
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 },
    );
  const { data, error } = await admin
    .from("reward_redemptions")
    .select("*, reward:quest_rewards(*)")
    .order("requested_at", { ascending: false })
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
export async function PATCH(request: NextRequest) {
  const { admin, user, role } = await getQuestRequestContext();
  if (!admin || !user || !isQuestAdmin(role))
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 },
    );
  const body = await request.json();
  const parsed = redemptionUpdateSchema.safeParse(body);
  if (!parsed.success || typeof body.id !== "string")
    return NextResponse.json(
      {
        error: parsed.success
          ? "Redemption ID is required"
          : parsed.error.issues[0]?.message,
      },
      { status: 400 },
    );
  const { data: target } = await admin
    .from("reward_redemptions")
    .select("user_id")
    .eq("id", body.id)
    .maybeSingle();
  if (!target)
    return NextResponse.json({ error: "Redemption not found" }, { status: 404 });
  if (target.user_id === user.id)
    return NextResponse.json(
      { error: "You cannot process your own redemption. Ask another admin." },
      { status: 403 },
    );
  if (parsed.data.status === "rejected") {
    const { data, error } = await admin.rpc("refund_reward_redemption", {
      p_redemption_id: body.id,
      p_status: "rejected",
      p_actor: user.id,
      p_note: parsed.data.admin_note ?? null,
    });
    return error
      ? NextResponse.json({ error: error.message }, { status: 409 })
      : NextResponse.json(data);
  }
  const { data, error } = await admin.rpc("process_reward_redemption", {
    p_redemption_id: body.id,
    p_status: parsed.data.status,
    p_actor: user.id,
    p_note: parsed.data.admin_note ?? null,
  });
  return error
    ? NextResponse.json({ error: error.message }, { status: 409 })
    : NextResponse.json(data);
}
