import { NextRequest, NextResponse } from "next/server";
import {
  getQuestRequestContext,
  getQuestUserDirectory,
} from "@/lib/server/dailyQuest";

const DISPLAY_LIMIT = 100;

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
  const [listResult, standingResult] = await Promise.all([
    admin.rpc("quest_leaderboard", {
      p_period: period,
      p_limit: DISPLAY_LIMIT,
    }),
    user
      ? admin.rpc("quest_leaderboard_standing", {
          p_period: period,
          p_user_id: user.id,
        })
      : Promise.resolve(null),
  ]);
  if (listResult.error)
    return NextResponse.json({ error: listResult.error.message }, {
      status: 500,
    });
  const rows = (listResult.data ?? []) as Array<{
    user_id: string;
    score: number | string;
  }>;
  // Own standing degrades to null rather than failing the whole board
  // (e.g. when the standing function has not been migrated yet).
  const standing =
    standingResult && !standingResult.error
      ? ((standingResult.data ?? []) as Array<{
          rank: number | string;
          score: number | string;
        }>)
      : [];
  const identities = await getQuestUserDirectory(
    admin,
    rows.map((row) => row.user_id),
  );
  const entries = rows.map((row, index) => {
    const identity = identities.get(row.user_id);
    return {
      rank: index + 1,
      // No user_id: this response is public and cacheable, and member UUIDs
      // are not needed to render the board.
      score: Number(row.score),
      // Discord/full name only — never the email fallback that
      // display_name carries; this response is publicly cacheable.
      display_name: identity?.discord_name ?? "Member",
      avatar_url: identity?.avatar_url ?? null,
      is_current_user: row.user_id === user?.id,
    };
  });
  return NextResponse.json(
    {
      entries,
      own_rank: standing.length ? Number(standing[0].rank) : null,
      own_score: standing.length ? Number(standing[0].score) : 0,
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
