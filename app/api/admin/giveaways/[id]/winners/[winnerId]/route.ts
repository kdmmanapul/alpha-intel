import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";
import { giveawayWinnerUpdateSchema } from "@/lib/validations/giveaway";

interface RouteParams { params: Promise<{ id: string; winnerId: string }> }

// Winners only move forward. `replaced` is set by the redraw and, like
// fulfilled/disqualified/expired, is terminal: reviving one would leave two
// winners holding the same prize slot.
const ALLOWED_TRANSITIONS: Record<string, readonly string[]> = {
  selected: ["notified", "claimed", "fulfilled", "disqualified", "expired"],
  notified: ["claimed", "fulfilled", "disqualified", "expired"],
  claimed: ["fulfilled", "disqualified"],
  fulfilled: [],
  disqualified: [],
  expired: [],
  replaced: [],
};

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id, winnerId } = await params;
  const { admin, user, role } = await getGiveawayRequestContext();
  if (!admin || !user || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = giveawayWinnerUpdateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const { data: current, error: readError } = await admin
    .from("giveaway_winners")
    .select("status, status_note")
    .eq("id", winnerId)
    .eq("giveaway_id", id)
    .maybeSingle();
  if (readError) return NextResponse.json({ error: readError.message }, { status: 500 });
  if (!current) return NextResponse.json({ error: "Winner not found" }, { status: 404 });

  const nextStatus = parsed.data.status;
  if (nextStatus !== current.status && !(ALLOWED_TRANSITIONS[current.status] ?? []).includes(nextStatus)) {
    return NextResponse.json(
      { error: `A ${current.status} winner cannot be changed to ${nextStatus}` },
      { status: 409 },
    );
  }
  if (["disqualified", "expired"].includes(nextStatus) && nextStatus !== current.status && !parsed.data.status_note) {
    return NextResponse.json({ error: "A reason is required to disqualify or expire a winner" }, { status: 400 });
  }

  // Keep earlier notes: append a timestamped, attributed line instead of
  // overwriting, so the winner's history stays reviewable.
  const note = parsed.data.status_note?.trim();
  const statusNote = note
    ? [current.status_note, `[${new Date().toISOString()}] ${current.status} -> ${nextStatus} by ${user.id}: ${note}`]
        .filter(Boolean)
        .join("\n")
    : current.status_note;

  // The status guard makes a concurrent change fail instead of silently winning.
  const { data, error } = await admin
    .from("giveaway_winners")
    .update({ status: nextStatus, status_note: statusNote, updated_at: new Date().toISOString() })
    .eq("id", winnerId)
    .eq("giveaway_id", id)
    .eq("status", current.status)
    .select()
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Winner changed while you were editing; reload and try again" }, { status: 409 });
  return NextResponse.json(data);
}
