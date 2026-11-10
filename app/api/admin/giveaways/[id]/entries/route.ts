import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";

interface RouteParams { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, role } = await getGiveawayRequestContext();
  if (!admin || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const status = new URL(request.url).searchParams.get("status");
  let query = admin.from("giveaway_entries").select("*, submissions:giveaway_task_submissions(*, task:giveaway_tasks(*))").eq("giveaway_id", id).order("submitted_at", { ascending: false });
  if (status && status !== "all") query = query.eq("status", status);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
