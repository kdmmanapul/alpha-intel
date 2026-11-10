import { NextResponse } from "next/server";
import { getQuestRequestContext, redactRedemptionReward } from "@/lib/server/dailyQuest";

export async function GET() {
  const { admin, user } = await getQuestRequestContext();
  if (!admin) return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  const [{ data: rewards, error }, { data: redemptions }] = await Promise.all([
    admin
      .from("quest_rewards")
      .select(
        "id, title, description, image_url, point_cost, stock_quantity, status, sort_order, created_at",
      )
      .eq("status", "published")
      .order("sort_order")
      .order("created_at"),
    user ? admin.from("reward_redemptions").select("*, reward:quest_rewards(*)").eq("user_id", user.id).order("requested_at", { ascending: false }) : Promise.resolve({ data: [] }),
  ]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({
    rewards: rewards ?? [],
    redemptions: (redemptions ?? []).map(redactRedemptionReward),
  });
}
