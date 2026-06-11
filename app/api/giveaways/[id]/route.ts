import { NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";
import { getGiveawayDetail } from "@/lib/server/giveawayData";

interface RouteParams { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const { admin, user, role } = await getGiveawayRequestContext();
  if (!admin) return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  const result = await getGiveawayDetail(admin, id, user?.id, isGiveawayAdmin(role));
  if (!result.data) return NextResponse.json({ error: "Giveaway not found" }, { status: 404 });
  if (!["published", "drawn", "archived"].includes(result.data.status) && !isGiveawayAdmin(role)) {
    return NextResponse.json({ error: "Giveaway not found" }, { status: 404 });
  }
  return NextResponse.json(result.data);
}
