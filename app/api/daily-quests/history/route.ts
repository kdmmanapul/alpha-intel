import { NextResponse } from "next/server";
import { getQuestRequestContext, redactRedemptionReward, stripQuestSecrets } from "@/lib/server/dailyQuest";

export async function GET() {
  const { admin, user } = await getQuestRequestContext();
  if (!admin || !user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const [{ data: submissions, error }, { data: transactions }, { data: redemptions }] = await Promise.all([
    admin.from("quest_submissions").select("*, quest:daily_quests(*)").eq("user_id", user.id).order("submitted_at", { ascending: false }).limit(100),
    admin.from("point_transactions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(100),
    admin.from("reward_redemptions").select("*, reward:quest_rewards(*)").eq("user_id", user.id).order("requested_at", { ascending: false }).limit(100),
  ]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    // Never send the auto-check answer key, or fulfilment instructions for
    // redemptions that are not yet approved.
    submissions: (submissions ?? []).map((item) => ({ ...item, quest: stripQuestSecrets(item.quest) })),
    transactions: transactions ?? [],
    redemptions: (redemptions ?? []).map(redactRedemptionReward),
  });
}

