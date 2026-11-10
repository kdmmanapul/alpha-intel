import { NextRequest, NextResponse } from "next/server";
import { getAppRequestContext } from "@/lib/server/appAccess";
import { liveEventSchema } from "@/lib/validations/liveEvent";
import { mapLiveEventRow, type LiveEventRow } from "@/lib/server/liveEventMapping";

export async function GET() {
  const { supabase, user, isAdmin } = await getAppRequestContext();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdmin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("live_events")
    .select("*")
    .order("starts_at", { ascending: true })
    .limit(500);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    events: (data as LiveEventRow[]).map(mapLiveEventRow),
  });
}

export async function POST(request: NextRequest) {
  const { supabase, user, isAdmin } = await getAppRequestContext();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdmin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const parsed = liveEventSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const body = parsed.data;

  const { data, error } = await supabase
    .from("live_events")
    .insert({
      title: body.title,
      description: body.description,
      location: body.location,
      event_url: body.eventUrl,
      starts_at: body.startsAt,
      ends_at: body.endsAt || null,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(mapLiveEventRow(data as LiveEventRow), { status: 201 });
}
