import type { Giveaway, GiveawayDetail } from "@/lib/types/giveaway";
import { getGiveawayPhase } from "@/lib/types/giveaway";

type DatabaseClient = NonNullable<ReturnType<typeof import("@/lib/supabase/server").createServiceRoleClient>>;

/** Winner statuses that still hold a prize slot. */
const ACTIVE_WINNER_STATUSES = new Set(["selected", "notified", "claimed", "fulfilled"]);

// A canonical v4-style UUID; anything else is treated as a slug.
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True only for real UUIDs. Slugs (with or without hyphens) return false. */
export function isGiveawayUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

// The public giveaway shape mirrors the column-level GRANT in the hardening
// migration exactly: no created_by, no raw cover_image_path. Service-role
// queries bypass those grants, so responses must enforce the set themselves.
export function pickPublicGiveaway(row: Record<string, unknown>) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    rules: row.rules,
    eligibility_copy: row.eligibility_copy,
    cover_image_url: row.cover_image_url ?? null,
    status: row.status,
    starts_at: row.starts_at,
    ends_at: row.ends_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function getGiveawayDetail(admin: DatabaseClient, idOrSlug: string, userId?: string | null, includePrivate = false) {
  let query = admin
    .from("giveaways")
    .select(
      "*, prizes:giveaway_prizes(*), tasks:giveaway_tasks(*), bonus_actions:giveaway_bonus_actions(*)",
    );
  // Look up by id only when the value is a real UUID; every other value is a
  // slug (which may or may not contain a hyphen, e.g. "testgiveawaya").
  query = isGiveawayUuid(idOrSlug) ? query.eq("id", idOrSlug) : query.eq("slug", idOrSlug);
  const { data, error } = await query.single();
  if (error || !data) return { data: null, error };

  const [{ count: entryCount }, { count: totalEntryCount }, { count: pendingCount }, { count: eligibleCount }, winnersResult, entryResult] = await Promise.all([
    admin.from("giveaway_entries").select("id", { count: "exact", head: true }).eq("giveaway_id", data.id).neq("status", "withdrawn"),
    admin.from("giveaway_entries").select("id", { count: "exact", head: true }).eq("giveaway_id", data.id),
    admin.from("giveaway_entries").select("id", { count: "exact", head: true }).eq("giveaway_id", data.id).eq("status", "pending_review"),
    admin.from("giveaway_entries").select("id", { count: "exact", head: true }).eq("giveaway_id", data.id).eq("status", "eligible"),
    admin.from("giveaway_winners").select("*, prize:giveaway_prizes(*), entry:giveaway_entries(*)").eq("giveaway_id", data.id).order("selected_at"),
    userId ? admin.from("giveaway_entries").select("*, submissions:giveaway_task_submissions(*, task:giveaway_tasks(*))").eq("giveaway_id", data.id).eq("user_id", userId).maybeSingle() : Promise.resolve({ data: null }),
  ]);

  const currentEntry =
    (entryResult.data as GiveawayDetail["current_entry"]) ?? null;

  // Public winners mirror the giveaway_winners column-level GRANT: no entry
  // linkage, no draw linkage, and no status_note (the admin audit note).
  // `is_mine` is computed server-side so the member can find their own win
  // without the entry id being exposed.
  const winners = ((winnersResult.data ?? []) as unknown as Array<Record<string, unknown>>).map((winner) => {
    const isMine = Boolean(currentEntry && winner.entry_id === currentEntry.id);
    if (includePrivate) return { ...winner, is_mine: isMine };
    return {
      is_mine: isMine,
      id: winner.id,
      giveaway_id: winner.giveaway_id,
      prize_id: winner.prize_id,
      prize_position: winner.prize_position,
      masked_name: winner.masked_name,
      status: winner.status,
      replaces_winner_id: winner.replaces_winner_id,
      selected_at: winner.selected_at,
      updated_at: winner.updated_at,
      prize: winner.prize,
    };
  });

  // Raffle Tickets the member holds here, and which Bonus Actions produced them,
  // so the page can show what is already banked and what is still open.
  const { data: ticketRows } = currentEntry
    ? await admin
        .from("giveaway_tickets")
        .select("id, source, bonus_action_id")
        .eq("entry_id", currentEntry.id)
    : { data: null };
  const myTickets = ticketRows ?? [];
  // Replaced, disqualified, and expired winners no longer hold the prize, so
  // they must not keep receiving the private claim instructions.
  const isWinner = Boolean(
    currentEntry &&
      (winnersResult.data ?? []).some(
        (winner) =>
          winner.entry_id === currentEntry.id &&
          ACTIVE_WINNER_STATUSES.has(winner.status),
      ),
  );

  const base = includePrivate
    ? (data as unknown as Giveaway)
    : (pickPublicGiveaway(data) as unknown as Giveaway);
  const detail: GiveawayDetail = {
    ...base,
    claim_instructions:
      includePrivate || isWinner ? data.claim_instructions : "",
    phase: getGiveawayPhase(data as Giveaway),
    prizes: (data.prizes ?? []).sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order),
    tasks: (data.tasks ?? []).sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order),
    bonus_actions: (data.bonus_actions ?? []).sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order),
    my_ticket_count: myTickets.length,
    my_bonus_action_ids: myTickets
      .map((ticket: { bonus_action_id: string | null }) => ticket.bonus_action_id)
      .filter((id: string | null): id is string => Boolean(id)),
    winners: winners as unknown as GiveawayDetail["winners"],
    entry_count: entryCount ?? 0,
    total_entry_count: includePrivate ? totalEntryCount ?? 0 : undefined,
    pending_review_count: includePrivate ? pendingCount ?? 0 : undefined,
    eligible_count: includePrivate ? eligibleCount ?? 0 : undefined,
    current_entry: currentEntry,
    is_locked: (entryCount ?? 0) > 0,
  };

  return { data: detail, error: null };
}
