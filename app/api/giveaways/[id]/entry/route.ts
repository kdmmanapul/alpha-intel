import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayVerified, userSnapshot } from "@/lib/server/giveawayAuth";
import { giveawayEntrySchema } from "@/lib/validations/giveaway";
import { consumeAppRateLimit } from "@/lib/server/appAccess";

interface RouteParams { params: Promise<{ id: string }> }

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, user, discordRoles } = await getGiveawayRequestContext();
  if (!admin) return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  if (!user) return NextResponse.json({ error: "Sign in to enter this giveaway" }, { status: 401 });
  if (!isGiveawayVerified(discordRoles)) return NextResponse.json({ error: "A verified Discord membership is required" }, { status: 403 });
  try {
    if (!(await consumeAppRateLimit(admin, user.id, "giveaway_entry", 10, 60))) {
      return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
    }
  } catch {
    return NextResponse.json({ error: "Unable to verify request limit" }, { status: 503 });
  }

  const parsed = giveawayEntrySchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const { data: giveaway } = await admin.from("giveaways").select("id, status, starts_at, ends_at").eq("id", id).single();
  if (!giveaway || giveaway.status !== "published" || new Date(giveaway.starts_at) > new Date() || new Date(giveaway.ends_at) < new Date()) {
    return NextResponse.json({ error: "This giveaway is not open for entries" }, { status: 409 });
  }

  const { data: tasks } = await admin.from("giveaway_tasks").select("*").eq("giveaway_id", id).order("sort_order");
  if (!tasks?.length) return NextResponse.json({ error: "This giveaway has no entry tasks" }, { status: 409 });
  const submitted = new Map(parsed.data.submissions.map((item) => [item.task_id, item.proof_text?.trim() || null]));
  if (tasks.some((task) => !submitted.has(task.id) || (task.proof_label ? !submitted.get(task.id) : submitted.get(task.id) !== "__confirmed__"))) {
    return NextResponse.json({ error: "Complete every required task and proof field" }, { status: 400 });
  }

  const needsReview = tasks.some((task) => task.requires_review);
  const { data: existing } = await admin
    .from("giveaway_entries")
    .select("id, status, rejection_reason, withdrawn_at, submitted_at")
    .eq("giveaway_id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (existing && !["rejected", "withdrawn"].includes(existing.status)) {
    return NextResponse.json({ error: "You have already entered this giveaway" }, { status: 409 });
  }

  const entryPayload = {
    giveaway_id: id,
    user_id: user.id,
    status: needsReview ? "pending_review" : "eligible",
    ...userSnapshot(user),
    rejection_reason: null,
    withdrawn_at: null,
    submitted_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const entryResult = existing
    ? await admin.from("giveaway_entries").update(entryPayload).eq("id", existing.id).select().single()
    : await admin.from("giveaway_entries").insert(entryPayload).select().single();
  if (entryResult.error || !entryResult.data) return NextResponse.json({ error: entryResult.error?.message }, { status: 500 });

  const submissions = tasks.map((task) => ({
    entry_id: entryResult.data.id,
    task_id: task.id,
    proof_text: submitted.get(task.id),
    status: task.requires_review ? "pending" : "accepted",
    rejection_reason: null,
    reviewed_by: null,
    reviewed_at: task.requires_review ? null : new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));
  const { error } = await admin.from("giveaway_task_submissions").upsert(submissions, { onConflict: "entry_id,task_id" });
  if (error) {
    if (existing) {
      await admin
        .from("giveaway_entries")
        .update({
          status: existing.status,
          rejection_reason: existing.rejection_reason,
          withdrawn_at: existing.withdrawn_at,
          submitted_at: existing.submitted_at,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id);
    } else {
      await admin.from("giveaway_entries").delete().eq("id", entryResult.data.id);
    }
    return NextResponse.json({ error: "Unable to save giveaway tasks" }, { status: 500 });
  }
  return NextResponse.json({ entry: entryResult.data }, { status: existing ? 200 : 201 });
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, user } = await getGiveawayRequestContext();
  if (!admin) return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    if (!(await consumeAppRateLimit(admin, user.id, "giveaway_withdraw", 10, 60))) {
      return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
    }
  } catch {
    return NextResponse.json({ error: "Unable to verify request limit" }, { status: 503 });
  }
  const { data: giveaway } = await admin.from("giveaways").select("ends_at, status").eq("id", id).single();
  if (!giveaway || giveaway.status !== "published" || new Date(giveaway.ends_at) < new Date()) {
    return NextResponse.json({ error: "Entries can no longer be withdrawn" }, { status: 409 });
  }
  const { error } = await admin.from("giveaway_entries").update({ status: "withdrawn", withdrawn_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("giveaway_id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
