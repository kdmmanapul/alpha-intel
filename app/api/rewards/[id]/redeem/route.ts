import { NextRequest, NextResponse } from "next/server";
import {
  consumeQuestRateLimit,
  getQuestRequestContext,
} from "@/lib/server/dailyQuest";
import { redemptionRequestSchema } from "@/lib/validations/dailyQuest";

interface RouteParams {
  params: Promise<{ id: string }>;
}
export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, user } = await getQuestRequestContext();
  if (!admin || !user)
    return NextResponse.json(
      { error: "Sign in to redeem rewards" },
      { status: 401 },
    );
  try {
    if (!(await consumeQuestRateLimit(admin, user.id, "reward_redeem", 10, 60)))
      return NextResponse.json(
        { error: "Too many redemption attempts. Try again shortly." },
        { status: 429 },
      );
  } catch {
    return NextResponse.json(
      { error: "Unable to verify request limit" },
      { status: 503 },
    );
  }
  const parsed = redemptionRequestSchema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message },
      { status: 400 },
    );
  const { data, error } = await admin.rpc("request_reward_redemption", {
    p_reward_id: id,
    p_user_id: user.id,
    p_member_note: parsed.data.member_note ?? null,
    p_request_key: parsed.data.request_key,
  });
  if (error)
    return NextResponse.json({ error: error.message }, { status: 409 });
  return NextResponse.json({ redemption: data }, { status: 201 });
}
