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

/** Award every published Engagement Quest that points at this exact post and action. */
async function awardMatchingQuests(
  admin: AdminClient,
  userId: string,
  event: SocialEngagementEvent,
): Promise<string[]> {
  if (!event.targetPostId) return [];

  const { data: quests } = await admin
    .from("daily_quests")
    .select("*")
    .eq("proof_mode", "social_verified")
    .eq("social_platform", event.platform)
    .eq("target_post_id", event.targetPostId)
    .eq("engagement_kind", event.kind)
    .eq("status", "published");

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

    // An Engagement Quest is earned once per Target Post, so the post id is the
    // occurrence key. Swapping the quest's post reopens it for everyone.
    const occurrenceKey = event.targetPostId;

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
  if (!event.targetPostId) return [];

  const { data: actions } = await admin
    .from("giveaway_bonus_actions")
    .select("id")
    .eq("social_platform", event.platform)
    .eq("target_post_id", event.targetPostId)
    .eq("engagement_kind", event.kind);

  if (!actions?.length) return [];

  const minted: string[] = [];
  for (const action of actions) {
    // Rejections here are ordinary: the member may have no entry, or the
    // giveaway may have closed. Only a real ticket counts.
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
