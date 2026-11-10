import { NextResponse } from "next/server";
import {
  consumeQuestRateLimit,
  getQuestRequestContext,
} from "@/lib/server/dailyQuest";

interface RouteParams {
  params: Promise<{ id: string }>;
}
export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const { admin, user } = await getQuestRequestContext();
  if (!admin || !user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    if (
      !(await consumeQuestRateLimit(
        admin,
        user.id,
        "redemption_cancel",
        10,
        60,
      ))
    )
      return NextResponse.json(
        { error: "Too many cancellation attempts. Try again shortly." },
        { status: 429 },
      );
  } catch {
    return NextResponse.json(
      { error: "Unable to verify request limit" },
      { status: 503 },
    );
  }
  const { data, error } = await admin.rpc("refund_reward_redemption", {
    p_redemption_id: id,
    p_status: "cancelled",
    p_actor: user.id,
    p_note: null,
  });
  if (error)
    return NextResponse.json({ error: error.message }, { status: 409 });
  return NextResponse.json({ redemption: data });
}
