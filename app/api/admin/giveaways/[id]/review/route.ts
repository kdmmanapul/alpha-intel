import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";
import { giveawayReviewSchema } from "@/lib/validations/giveaway";

interface RouteParams { params: Promise<{ id: string }> }

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, user, role } = await getGiveawayRequestContext();
  if (!admin || !user || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = giveawayReviewSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const { data: submission } = await admin.from("giveaway_task_submissions").select("entry_id, entry:giveaway_entries(giveaway_id, user_id)").eq("id", parsed.data.submission_id).single();
  const entryRelation = submission?.entry as unknown as { giveaway_id?: string; user_id?: string } | null;
  if (!submission || entryRelation?.giveaway_id !== id) return NextResponse.json({ error: "Submission not found" }, { status: 404 });
  // An admin who enters a giveaway must not approve their own tasks.
  if (entryRelation?.user_id === user.id) return NextResponse.json({ error: "You cannot review your own entry. Ask another admin." }, { status: 403 });
  const { error } = await admin.from("giveaway_task_submissions").update({
    status: parsed.data.status,
    rejection_reason: parsed.data.status === "rejected" ? parsed.data.rejection_reason : null,
    reviewed_by: user.id,
    reviewed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("id", parsed.data.submission_id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const { data: all } = await admin.from("giveaway_task_submissions").select("status, rejection_reason").eq("entry_id", submission.entry_id);
  const rejected = (all ?? []).find((item) => item.status === "rejected");
  const pending = (all ?? []).some((item) => item.status === "pending");
  const entryStatus = rejected ? "rejected" : pending ? "pending_review" : "eligible";
  await admin.from("giveaway_entries").update({ status: entryStatus, rejection_reason: rejected?.rejection_reason ?? null, updated_at: new Date().toISOString() }).eq("id", submission.entry_id);
  return NextResponse.json({ success: true, entry_status: entryStatus });
}
