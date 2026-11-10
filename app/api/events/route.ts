import { NextRequest, NextResponse } from "next/server";
import { getAppRequestContext } from "@/lib/server/appAccess";
import { mapLiveEventRow, type LiveEventRow } from "@/lib/server/liveEventMapping";

// Public read of scheduled live events (visible to everyone).
export async function GET(request: NextRequest) {
  const { supabase } = await getAppRequestContext();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const scope = request.nextUrl.searchParams.get("scope") ?? "upcoming";

  let query = supabase
    .from("live_events")
    .select("*")
    .order("starts_at", { ascending: true })
    .limit(200);

  if (scope === "upcoming") {
    // Include events that started in the past 12h (still "live") and everything ahead
    const cutoff = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();
    query = query.gte("starts_at", cutoff);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    events: (data as LiveEventRow[]).map(mapLiveEventRow),
  });
}
