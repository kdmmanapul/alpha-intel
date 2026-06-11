import type { Giveaway, GiveawayDetail } from "@/lib/types/giveaway";
import { getGiveawayPhase } from "@/lib/types/giveaway";

type DatabaseClient = NonNullable<ReturnType<typeof import("@/lib/supabase/server").createServiceRoleClient>>;

export async function getGiveawayDetail(admin: DatabaseClient, idOrSlug: string, userId?: string | null, includePrivate = false) {
  let query = admin.from("giveaways").select("*, prizes:giveaway_prizes(*), tasks:giveaway_tasks(*)");
  query = idOrSlug.includes("-") && !/^[0-9a-f-]{36}$/i.test(idOrSlug) ? query.eq("slug", idOrSlug) : query.eq("id", idOrSlug);
  const { data, error } = await query.single();
  if (error || !data) return { data: null, error };

  const [{ count: entryCount }, { count: pendingCount }, { count: eligibleCount }, winnersResult, entryResult] = await Promise.all([
    admin.from("giveaway_entries").select("id", { count: "exact", head: true }).eq("giveaway_id", data.id).neq("status", "withdrawn"),
    admin.from("giveaway_entries").select("id", { count: "exact", head: true }).eq("giveaway_id", data.id).eq("status", "pending_review"),
    admin.from("giveaway_entries").select("id", { count: "exact", head: true }).eq("giveaway_id", data.id).eq("status", "eligible"),
    admin.from("giveaway_winners").select("*, prize:giveaway_prizes(*), entry:giveaway_entries(*)").eq("giveaway_id", data.id).order("selected_at"),
    userId ? admin.from("giveaway_entries").select("*, submissions:giveaway_task_submissions(*, task:giveaway_tasks(*))").eq("giveaway_id", data.id).eq("user_id", userId).maybeSingle() : Promise.resolve({ data: null }),
  ]);

  const winners = ((winnersResult.data ?? []) as unknown as Array<Record<string, unknown>>).map((winner) => {
    if (includePrivate) return winner;
    const publicWinner = { ...winner };
    delete publicWinner.entry;
    return publicWinner;
  });
  const currentEntry =
    (entryResult.data as GiveawayDetail["current_entry"]) ?? null;
  const isWinner = Boolean(
    currentEntry &&
      (winnersResult.data ?? []).some(
        (winner) => winner.entry_id === currentEntry.id,
      ),
  );

  const detail: GiveawayDetail = {
    ...(data as unknown as Giveaway),
    claim_instructions:
      includePrivate || isWinner ? data.claim_instructions : "",
    phase: getGiveawayPhase(data as Giveaway),
    prizes: (data.prizes ?? []).sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order),
    tasks: (data.tasks ?? []).sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order),
    winners: winners as unknown as GiveawayDetail["winners"],
    entry_count: entryCount ?? 0,
    pending_review_count: includePrivate ? pendingCount ?? 0 : undefined,
    eligible_count: includePrivate ? eligibleCount ?? 0 : undefined,
    current_entry: currentEntry,
    is_locked: (entryCount ?? 0) > 0,
  };

  return { data: detail, error: null };
}
