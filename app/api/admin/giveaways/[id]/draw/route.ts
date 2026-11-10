import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";
import { z } from "zod";

interface RouteParams { params: Promise<{ id: string }> }

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { supabase, role } = await getGiveawayRequestContext();
  if (!supabase || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const body = await request.json().catch(() => ({}));
  const parsed = z.object({ replacement_winner_id: z.string().uuid().nullable().optional() }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid redraw request" }, { status: 400 });
  const { data, error } = await supabase.rpc("draw_giveaway", { target_giveaway_id: id, replacement_winner_id: parsed.data.replacement_winner_id ?? null });
  if (error) return NextResponse.json({ error: error.message }, { status: 409 });
  return NextResponse.json({ draw_id: data });
}
