import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext } from "@/lib/server/giveawayAuth";
import { pickPublicGiveaway } from "@/lib/server/giveawayData";
import { getGiveawayPhase, type Giveaway } from "@/lib/types/giveaway";

export async function GET(request: NextRequest) {
  const { admin, user } = await getGiveawayRequestContext();
  if (!admin) return NextResponse.json({ error: "Database not configured" }, { status: 500 });

  const view = new URL(request.url).searchParams.get("view") ?? "all";
  const { data, error } = await admin
    .from("giveaways")
    .select("*, prizes:giveaway_prizes(*), winners:giveaway_winners(id, masked_name, status, prize:giveaway_prizes(title))")
    .in("status", ["published", "drawn", "archived"])
    .order("starts_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const ids = (data ?? []).map((item) => item.id);
  const [{ data: entries }, { data: ownEntries }] = await Promise.all([
    ids.length ? admin.from("giveaway_entries").select("giveaway_id, status").in("giveaway_id", ids).neq("status", "withdrawn") : Promise.resolve({ data: [] }),
    user && ids.length ? admin.from("giveaway_entries").select("giveaway_id, status").eq("user_id", user.id).in("giveaway_id", ids) : Promise.resolve({ data: [] }),
  ]);

  const result = (data ?? []).map((item) => {
    const phase = getGiveawayPhase(item as Giveaway);
    return {
      ...pickPublicGiveaway(item),
      prizes: item.prizes,
      winners: item.winners,
      claim_instructions: "",
      phase,
      entry_count: (entries ?? []).filter((entry) => entry.giveaway_id === item.id).length,
      current_entry_status: (ownEntries ?? []).find((entry) => entry.giveaway_id === item.id)?.status ?? null,
    };
  }).filter((item) => view === "all" || item.phase === view || (view === "past" && ["ended", "cancelled"].includes(item.phase)));

  return NextResponse.json(result);
}
