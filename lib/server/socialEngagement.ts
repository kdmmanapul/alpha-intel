// Turn a verified Facebook/Instagram engagement into points and Raffle Tickets.
//
// This runs from the webhook, so nothing here throws for an ordinary miss: a
// comment from someone who has not linked, on a post no quest points at, is a
// normal event and simply credits nothing.

import type { createServiceRoleClient } from "@/lib/supabase/server";
import type { SocialEngagementEvent } from "@/lib/server/meta/events";
import { isQuestOpen, isQuestVerified, getManilaDate } from "@/lib/server/dailyQuest";
import { isQuestFull } from "@/lib/server/questLimits";
import { consumeLinkCode, findLinkCode, findLinkedUserId, retireLinkCode } from "@/lib/server/socialLink";

type AdminClient = NonNullable<ReturnType<typeof createServiceRoleClient>>;

export interface CreditOutcome {
  userId: string | null;
  /** Set when this event was the member's account-linking comment. */
  linkEstablished: boolean;
  questIdsAwarded: string[];
  bonusActionIdsTicketed: string[];
  /** Why nothing happened, for logs. Never surfaced to the caller of the webhook. */
  note?: string;
}

const EMPTY: CreditOutcome = {
  userId: null,
  linkEstablished: false,
  questIdsAwarded: [],
  bonusActionIdsTicketed: [],
};

/**
 * Work out which member produced an engagement.
 * An unlinked author is not yet a member to us — unless this very comment carries
 * a live Link Code, which is exactly how linking happens.
 */
async function resolveMember(
  admin: AdminClient,
  event: SocialEngagementEvent,
): Promise<{ userId: string | null; linkEstablished: boolean; note?: string }> {
  if (!event.actorId) return { userId: null, linkEstablished: false, note: "no author id" };

  const code = findLinkCode(event.text);

  const linkedUserId = await findLinkedUserId(admin, event.platform, event.actorId);
  if (linkedUserId) {
    // An already-linked account posting a code cannot use it, but the code is
    // now public in the thread: burn it so no stranger can redeem it next.
    if (code) await retireLinkCode(admin, code, event.platform);
    return { userId: linkedUserId, linkEstablished: false };
  }

  if (!code) return { userId: null, linkEstablished: false, note: "author not linked" };

  const result = await consumeLinkCode(
    admin,
    code,
    event.platform,
    event.actorId,
    event.actorUsername,
  );
  return result.status === "linked"
    ? { userId: result.userId ?? null, linkEstablished: true }
    : { userId: null, linkEstablished: false, note: `link code ${result.status}` };
}

/**
 * How an event finds the quests and Bonus Actions it satisfies.
 *
 * - A comment names the exact post it was left on, so it matches only quests
 *   and Bonus Actions bound to that Target Post.
 * - A tagged repost cannot name one. Instagram's `mentions` webhook carries only
 *   the member's own media id, and `mentioned_media` exposes that media's
 *   caption, owner and counts — nothing that points back at the post of ours
 *   that inspired it. So a verified mention matches every open repost-kind
 *   quest and Bonus Action on that platform. The trade-off: with several open
 *   at once, one mention credits all of them. That is bounded by the
 *   per-Target-Post occurrence key (a member earns each binding once, however
 *   many times they mention us), by the social point cap, and by the admin
 *   form advising one open repost quest at a time.
 *
 * Returns null when the event can match nothing.
 */
function targetMatchFor(
  event: SocialEngagementEvent,
): { postId: string } | { anyPost: true } | null {
  if (event.targetPostId) return { postId: event.targetPostId };
  if (event.kind === "tagged_repost") return { anyPost: true };
  return null;
}

/** Award every published Engagement Quest this action satisfies. */
async function awardMatchingQuests(
  admin: AdminClient,
  userId: string,
  event: SocialEngagementEvent,
): Promise<string[]> {
  const match = targetMatchFor(event);
  if (!match) return [];

  let query = admin
    .from("daily_quests")
    .select("*")
    .eq("proof_mode", "social_verified")
    .eq("social_platform", event.platform)
    .eq("engagement_kind", event.kind)
    .eq("status", "published");
  if ("postId" in match) query = query.eq("target_post_id", match.postId);
  const { data: quests } = await query;

  if (!quests?.length) return [];

  const { data: roleRow } = await admin
    .from("user_roles")
    .select("discord_roles")
    .eq("user_id", userId)
    .maybeSingle();
  const discordRoles: string[] = roleRow?.discord_roles ?? [];

  const awarded: string[] = [];
  for (const quest of quests) {
    if (!isQuestOpen(quest)) continue;
    if (quest.eligibility === "verified_discord" && !isQuestVerified(discordRoles)) continue;

    // An Engagement Quest is earned once per Target Post, so the quest's post id
    // is the occurrence key. Swapping the quest's post reopens it for everyone.
    // Taken from the quest, not the event: a tagged repost carries no post id,
    // and for a comment the two are equal by the query above.
    const occurrenceKey: string | null = quest.target_post_id;
    if (!occurrenceKey) continue;

    const { data: existing } = await admin
      .from("quest_submissions")
      .select("id, status")
      .eq("quest_id", quest.id)
      .eq("user_id", userId)
      .eq("occurrence_key", occurrenceKey)
      .maybeSingle();
    if (existing && existing.status !== "rejected") continue;

    if (quest.max_completions !== null && quest.max_completions !== undefined) {
      const { count } = await admin
        .from("quest_submissions")
        .select("id", { count: "exact", head: true })
        .eq("quest_id", quest.id)
        .eq("status", "accepted");
      if (isQuestFull(quest.max_completions, count ?? 0)) continue;
    }

    const now = new Date().toISOString();
    const payload = {
      quest_id: quest.id,
      user_id: userId,
      occurrence_date: getManilaDate(),
      occurrence_key: occurrenceKey,
      proof_text: null,
      status: "pending_review",
      rejection_reason: null,
      reviewed_by: null,
      reviewed_at: null,
      points_awarded: 0,
      submitted_at: now,
      updated_at: now,
    };

    const written = existing
      ? await admin.from("quest_submissions").update(payload).eq("id", existing.id).select().single()
      : await admin.from("quest_submissions").insert(payload).select().single();
    if (written.error || !written.data) continue;

    // The platform already verified the action, so there is no review step.
    const award = await admin.rpc("award_quest_submission", {
      p_submission_id: written.data.id,
      p_reviewer: userId,
    });
    if (!award.error) awarded.push(quest.id);
  }
  return awarded;
}

/** Mint a Raffle Ticket for every giveaway Bonus Action this engagement satisfies. */
async function mintMatchingTickets(
  admin: AdminClient,
  userId: string,
  event: SocialEngagementEvent,
): Promise<string[]> {
  const match = targetMatchFor(event);
  if (!match) return [];

  let query = admin
    .from("giveaway_bonus_actions")
    .select("id")
    .eq("social_platform", event.platform)
    .eq("engagement_kind", event.kind);
  if ("postId" in match) query = query.eq("target_post_id", match.postId);
  const { data: actions } = await query;

  if (!actions?.length) return [];

  const minted: string[] = [];
  for (const action of actions) {
    // Rejections here are ordinary: the member may have no entry, or the
    // giveaway may have closed. Only a real ticket counts. The RPC holds at
    // most one ticket per entry and Bonus Action, so replays mint nothing new.
    const { error } = await admin.rpc("mint_bonus_action_ticket", {
      p_bonus_action_id: action.id,
      p_user_id: userId,
    });
    if (!error) minted.push(action.id);
  }
  return minted;
}

/** Credit one verified engagement. Safe to call twice for the same event. */
export async function creditEngagement(
  admin: AdminClient,
  event: SocialEngagementEvent,
): Promise<CreditOutcome> {
  if (event.needsEnrichment) {
    return { ...EMPTY, note: "event was not enriched before crediting" };
  }

  const { userId, linkEstablished, note } = await resolveMember(admin, event);
  if (!userId) return { ...EMPTY, linkEstablished, note };

  const [questIdsAwarded, bonusActionIdsTicketed] = await Promise.all([
    awardMatchingQuests(admin, userId, event),
    mintMatchingTickets(admin, userId, event),
  ]);

  return { userId, linkEstablished, questIdsAwarded, bonusActionIdsTicketed };
}
