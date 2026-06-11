import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";
import { giveawayWinnerUpdateSchema } from "@/lib/validations/giveaway";

interface RouteParams { params: Promise<{ id: string; winnerId: string }> }

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id, winnerId } = await params;
  const { admin, role } = await getGiveawayRequestContext();
  if (!admin || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = giveawayWinnerUpdateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const { data, error } = await admin.from("giveaway_winners").update({ ...parsed.data, updated_at: new Date().toISOString() }).eq("id", winnerId).eq("giveaway_id", id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
