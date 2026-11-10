import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";
import { generateGiveawaySlug } from "@/lib/types/giveaway";
import { giveawayFormSchema } from "@/lib/validations/giveaway";
import { buildGiveawayPrizeRows, buildGiveawayBonusActionRows, buildGiveawayTaskRows } from "@/lib/server/giveawayPayloads";
import { describeWriteError } from "@/lib/server/dbErrors";

export async function GET() {
  const { admin, role } = await getGiveawayRequestContext();
  if (!admin || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const { data, error } = await admin.from("giveaways").select("*, prizes:giveaway_prizes(*), entries:giveaway_entries(id,status), winners:giveaway_winners(id,status)").order("created_at", { ascending: false });
  if (error) {
    const described = describeWriteError(error, "giveaway");
    return NextResponse.json({ error: described.message }, { status: described.status });
  }
  return NextResponse.json((data ?? []).map((item) => ({
    ...item,
    entry_count: item.entries?.length ?? 0,
    pending_review_count: item.entries?.filter((entry: { status: string }) => entry.status === "pending_review").length ?? 0,
    eligible_count: item.entries?.filter((entry: { status: string }) => entry.status === "eligible").length ?? 0,
    winner_count: item.winners?.length ?? 0,
    entries: undefined,
    winners: undefined,
  })));
}

export async function POST(request: NextRequest) {
  const { admin, user, role } = await getGiveawayRequestContext();
  if (!admin || !user || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const parsed = giveawayFormSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const body = parsed.data;
  let slug = body.slug || generateGiveawaySlug(body.title);
  const { count } = await admin.from("giveaways").select("id", { count: "exact", head: true }).eq("slug", slug);
  if (count) slug = `${slug}-${Date.now().toString(36)}`;
  const { prizes, tasks, bonus_actions, ...giveaway } = body;
  const { data, error } = await admin.from("giveaways").insert({ ...giveaway, slug, created_by: user.id }).select().single();
  if (error || !data) {
    const described = describeWriteError(error, "giveaway");
    return NextResponse.json({ error: described.message }, { status: described.status });
  }
  const prizePayloads = buildGiveawayPrizeRows(prizes, data.id).map((row) => row.payload);
  const taskPayloads = buildGiveawayTaskRows(tasks, data.id).map((row) => row.payload);
  const bonusActionPayloads = buildGiveawayBonusActionRows(bonus_actions ?? [], data.id).map((row) => row.payload);

  const prizeResult = await admin.from("giveaway_prizes").insert(prizePayloads);
  if (prizeResult.error) {
    await admin.from("giveaways").delete().eq("id", data.id);
    return NextResponse.json({ error: `Unable to save prizes: ${prizeResult.error.message}` }, { status: 500 });
  }

  const taskResult = await admin.from("giveaway_tasks").insert(taskPayloads);
  if (taskResult.error) {
    await admin.from("giveaways").delete().eq("id", data.id);
    return NextResponse.json({ error: `Unable to save tasks: ${taskResult.error.message}` }, { status: 500 });
  }

  if (bonusActionPayloads.length) {
    const bonusResult = await admin.from("giveaway_bonus_actions").insert(bonusActionPayloads);
    if (bonusResult.error) {
      await admin.from("giveaways").delete().eq("id", data.id);
      return NextResponse.json({ error: `Unable to save bonus actions: ${bonusResult.error.message}` }, { status: 500 });
    }
  }
  return NextResponse.json(data, { status: 201 });
}
