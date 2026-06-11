import { NextRequest, NextResponse } from "next/server";
import { getQuestRequestContext, maskMember } from "@/lib/server/dailyQuest";

export async function GET(request: NextRequest) {
  const { admin, user } = await getQuestRequestContext();
  if (!admin)
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 500 },
    );
  const period = new URL(request.url).searchParams.get("period") ?? "weekly";
  if (!["weekly", "monthly", "all"].includes(period))
    return NextResponse.json({ error: "Invalid period" }, { status: 400 });
  const { data, error } = await admin.rpc("quest_leaderboard", {
    p_period: period,
    p_limit: 500,
  });
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  const rows = (data ?? []) as Array<{
    user_id: string;
    score: number | string;
  }>;
  const scores = rows.map((item) => ({
    user_id: item.user_id,
    score: Number(item.score),
  }));
  const entries = scores.slice(0, 100).map((item, index) => ({
    rank: index + 1,
    ...item,
    display_name: maskMember(item.user_id),
    is_current_user: item.user_id === user?.id,
  }));
  const ownIndex = scores.findIndex((item) => item.user_id === user?.id);
  return NextResponse.json(
    {
      entries,
      own_rank: ownIndex >= 0 ? ownIndex + 1 : null,
      own_score: ownIndex >= 0 ? scores[ownIndex].score : 0,
    },
    {
      headers: {
        "Cache-Control": user
          ? "private, no-store"
          : "public, s-maxage=60, stale-while-revalidate=120",
      },
    },
  );
}
