import { NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";
import { getQuestUserDirectory } from "@/lib/server/dailyQuest";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const { admin, role } = await getGiveawayRequestContext();
  if (!admin || !isGiveawayAdmin(role))
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const { data, error } = await admin
    .from("giveaway_draws")
    .select("*")
    .eq("giveaway_id", id)
    .order("created_at");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const actors = await getQuestUserDirectory(
    admin,
    (data ?? []).map((draw) => draw.created_by),
  );
  return NextResponse.json(
    (data ?? []).map((draw) => ({
      ...draw,
      actor_name: actors.get(draw.created_by)?.display_name ?? "Unknown admin",
    })),
  );
}
