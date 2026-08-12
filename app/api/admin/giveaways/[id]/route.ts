import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";
import { getGiveawayDetail } from "@/lib/server/giveawayData";
import { resolveGiveawaySlug } from "@/lib/types/giveaway";
import { giveawayFormSchema } from "@/lib/validations/giveaway";
import { buildGiveawayPrizeRows, buildGiveawayTaskRows } from "@/lib/server/giveawayPayloads";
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
  const { prizes, tasks, ...body } = parsed.data;
  const prizeRows = buildGiveawayPrizeRows(prizes, id);
  const taskRows = buildGiveawayTaskRows(tasks, id);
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
  }
  return NextResponse.json({ ...data, is_locked: locked });
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, role } = await getGiveawayRequestContext();
  if (!admin || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = z.object({ status: z.enum(["draft", "published", "cancelled", "archived"]) }).safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid lifecycle status" }, { status: 400 });
  const { data: current } = await admin.from("giveaways").select("status").eq("id", id).single();
  if (!current) return NextResponse.json({ error: "Giveaway not found" }, { status: 404 });
  if (current.status === "drawn" && parsed.data.status !== "archived") return NextResponse.json({ error: "Drawn giveaways can only be archived" }, { status: 409 });
  if (current.status === "archived") return NextResponse.json({ error: "Archived giveaways are read-only" }, { status: 409 });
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
