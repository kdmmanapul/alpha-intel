import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";
import { getGiveawayDetail } from "@/lib/server/giveawayData";
import { resolveGiveawaySlug } from "@/lib/types/giveaway";
import { getGiveawayRulesProblem, giveawayFormSchema } from "@/lib/validations/giveaway";
import { buildGiveawayBonusActionRows, buildGiveawayPrizeRows, buildGiveawayTaskRows } from "@/lib/server/giveawayPayloads";
import { z } from "zod";

interface RouteParams { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, role } = await getGiveawayRequestContext();
  if (!admin || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const result = await getGiveawayDetail(admin, id, null, true);
  if (!result.data) return NextResponse.json({ error: "Giveaway not found" }, { status: 404 });
  return NextResponse.json(result.data);
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, role } = await getGiveawayRequestContext();
  if (!admin || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = giveawayFormSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const [{ count }, currentResult] = await Promise.all([
    admin.from("giveaway_entries").select("id", { count: "exact", head: true }).eq("giveaway_id", id),
    admin.from("giveaways").select("slug, status").eq("id", id).single(),
  ]);
  if (currentResult.error || !currentResult.data) return NextResponse.json({ error: "Giveaway not found" }, { status: 404 });
  const locked = (count ?? 0) > 0;
  const { prizes, tasks, bonus_actions, ...body } = parsed.data;
  // The schema only sees the requested status; a live giveaway keeps its
  // status here, so its official rules must not be blanked by an edit either.
  const resultingStatus = !locked && currentResult.data.status === "draft" ? body.status : currentResult.data.status;
  const rulesProblem = resultingStatus === "published" ? getGiveawayRulesProblem(body.rules) : null;
  if (rulesProblem) return NextResponse.json({ error: rulesProblem }, { status: 400 });
  const prizeRows = buildGiveawayPrizeRows(prizes, id);
  const taskRows = buildGiveawayTaskRows(tasks, id);
  const bonusRows = buildGiveawayBonusActionRows(bonus_actions ?? [], id);
  const update = locked
    ? { title: body.title, description: body.description, rules: body.rules, eligibility_copy: body.eligibility_copy, claim_instructions: body.claim_instructions, cover_image_url: body.cover_image_url, cover_image_path: body.cover_image_path, updated_at: new Date().toISOString() }
    : {
        ...body,
        // Once out of draft, status changes only through the lifecycle
        // endpoint — the edit form can neither unpublish nor bypass its
        // rules, which also keeps the published slug frozen forever.
        status: currentResult.data.status === "draft" ? body.status : currentResult.data.status,
        slug: resolveGiveawaySlug(currentResult.data, body.title),
        updated_at: new Date().toISOString(),
      };
  const { data, error } = await admin.from("giveaways").update(update).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!locked) {
    const [{ data: currentPrizes, error: currentPrizesError }, { data: currentTasks, error: currentTasksError }] = await Promise.all([
      admin.from("giveaway_prizes").select("id").eq("giveaway_id", id),
      admin.from("giveaway_tasks").select("id").eq("giveaway_id", id),
    ]);
    const { data: currentBonusActions, error: currentBonusError } = await admin
      .from("giveaway_bonus_actions").select("id").eq("giveaway_id", id);
    if (currentBonusError) return NextResponse.json({ error: `Unable to load bonus actions: ${currentBonusError.message}` }, { status: 500 });
    if (currentPrizesError) return NextResponse.json({ error: `Unable to load prizes: ${currentPrizesError.message}` }, { status: 500 });
    if (currentTasksError) return NextResponse.json({ error: `Unable to load tasks: ${currentTasksError.message}` }, { status: 500 });

    const currentPrizeIds = new Set((currentPrizes ?? []).map((item) => item.id));
    const currentTaskIds = new Set((currentTasks ?? []).map((item) => item.id));
    if (prizeRows.some((row) => row.id && !currentPrizeIds.has(row.id))) {
      return NextResponse.json({ error: "One or more prizes do not belong to this giveaway" }, { status: 400 });
    }
    if (taskRows.some((row) => row.id && !currentTaskIds.has(row.id))) {
      return NextResponse.json({ error: "One or more tasks do not belong to this giveaway" }, { status: 400 });
    }
    const currentBonusIds = new Set((currentBonusActions ?? []).map((item) => item.id));
    if (bonusRows.some((row) => row.id && !currentBonusIds.has(row.id))) {
      return NextResponse.json({ error: "One or more bonus actions do not belong to this giveaway" }, { status: 400 });
    }

    for (const row of prizeRows.filter((item) => item.id)) {
      const result = await admin.from("giveaway_prizes").update(row.payload).eq("id", row.id!).eq("giveaway_id", id);
      if (result.error) return NextResponse.json({ error: `Unable to update prizes: ${result.error.message}` }, { status: 500 });
    }
    const newPrizeRows = prizeRows.filter((item) => !item.id);
    const newPrizeResult = newPrizeRows.length
      ? await admin.from("giveaway_prizes").insert(newPrizeRows.map((row) => row.payload)).select("id")
      : { data: [], error: null };
    if (newPrizeResult.error) return NextResponse.json({ error: `Unable to save prizes: ${newPrizeResult.error.message}` }, { status: 500 });

    for (const row of taskRows.filter((item) => item.id)) {
      const result = await admin.from("giveaway_tasks").update(row.payload).eq("id", row.id!).eq("giveaway_id", id);
      if (result.error) {
        const newPrizeIds = (newPrizeResult.data ?? []).map((item) => item.id);
        if (newPrizeIds.length) await admin.from("giveaway_prizes").delete().in("id", newPrizeIds);
        return NextResponse.json({ error: `Unable to update tasks: ${result.error.message}` }, { status: 500 });
      }
    }
    const newTaskRows = taskRows.filter((item) => !item.id);
    const newTaskResult = newTaskRows.length
      ? await admin.from("giveaway_tasks").insert(newTaskRows.map((row) => row.payload)).select("id")
      : { data: [], error: null };
    if (newTaskResult.error) {
      const newPrizeIds = (newPrizeResult.data ?? []).map((item) => item.id);
      if (newPrizeIds.length) await admin.from("giveaway_prizes").delete().in("id", newPrizeIds);
      return NextResponse.json({ error: `Unable to save tasks: ${newTaskResult.error.message}` }, { status: 500 });
    }

    // Bonus Actions sit inside the same Entry Lock as tasks: once anyone has
    // entered, the set a member was promised can no longer change.
    for (const row of bonusRows.filter((item) => item.id)) {
      const result = await admin.from("giveaway_bonus_actions").update(row.payload).eq("id", row.id!).eq("giveaway_id", id);
      if (result.error) return NextResponse.json({ error: `Unable to update bonus actions: ${result.error.message}` }, { status: 500 });
    }
    const newBonusRows = bonusRows.filter((item) => !item.id);
    if (newBonusRows.length) {
      const result = await admin.from("giveaway_bonus_actions").insert(newBonusRows.map((row) => row.payload));
      if (result.error) return NextResponse.json({ error: `Unable to save bonus actions: ${result.error.message}` }, { status: 500 });
    }

    const retainedPrizeIds = new Set(prizeRows.flatMap((row) => row.id ? [row.id] : []));
    const retainedTaskIds = new Set(taskRows.flatMap((row) => row.id ? [row.id] : []));
    const removedPrizeIds = (currentPrizes ?? []).map((item) => item.id).filter((childId) => !retainedPrizeIds.has(childId));
    const removedTaskIds = (currentTasks ?? []).map((item) => item.id).filter((childId) => !retainedTaskIds.has(childId));

    if (removedPrizeIds.length) {
      const result = await admin.from("giveaway_prizes").delete().in("id", removedPrizeIds).eq("giveaway_id", id);
      if (result.error) return NextResponse.json({ error: `Unable to remove deleted prizes: ${result.error.message}` }, { status: 500 });
    }
    if (removedTaskIds.length) {
      const result = await admin.from("giveaway_tasks").delete().in("id", removedTaskIds).eq("giveaway_id", id);
      if (result.error) return NextResponse.json({ error: `Unable to remove deleted tasks: ${result.error.message}` }, { status: 500 });
    }
    const retainedBonusIds = new Set(bonusRows.flatMap((row) => row.id ? [row.id] : []));
    const removedBonusIds = (currentBonusActions ?? []).map((item) => item.id).filter((childId) => !retainedBonusIds.has(childId));
    if (removedBonusIds.length) {
      const result = await admin.from("giveaway_bonus_actions").delete().in("id", removedBonusIds).eq("giveaway_id", id);
      if (result.error) return NextResponse.json({ error: `Unable to remove deleted bonus actions: ${result.error.message}` }, { status: 500 });
    }
  }
  return NextResponse.json({ ...data, is_locked: locked });
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, role } = await getGiveawayRequestContext();
  if (!admin || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = z.object({ status: z.enum(["draft", "published", "cancelled", "archived"]) }).safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid lifecycle status" }, { status: 400 });
  const { data: current } = await admin.from("giveaways").select("status, rules").eq("id", id).single();
  if (!current) return NextResponse.json({ error: "Giveaway not found" }, { status: 404 });
  if (current.status === "drawn" && parsed.data.status !== "archived") return NextResponse.json({ error: "Drawn giveaways can only be archived" }, { status: 409 });
  if (current.status === "archived") return NextResponse.json({ error: "Archived giveaways are read-only" }, { status: 409 });
  if (parsed.data.status === "published") {
    const rulesProblem = getGiveawayRulesProblem(current.rules);
    if (rulesProblem) return NextResponse.json({ error: rulesProblem }, { status: 400 });
  }
  const { data, error } = await admin.from("giveaways").update({ status: parsed.data.status, updated_at: new Date().toISOString() }).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, role } = await getGiveawayRequestContext();
  if (!admin || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const { count } = await admin.from("giveaway_entries").select("id", { count: "exact", head: true }).eq("giveaway_id", id);
  if (count) return NextResponse.json({ error: "Giveaways with entries must be archived, not deleted" }, { status: 409 });
  const { error } = await admin.from("giveaways").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
