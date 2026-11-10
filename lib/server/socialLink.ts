// Social Links: proving a member controls a Facebook or Instagram account.
//
// A member posts a short Link Code as a comment on a pinned linking post. The
// webhook sees that comment, matches the code, and stores the platform-scoped
// author id against their account. Every later comment credits silently, with no
// code — so the codes only ever appear in one utility thread, never on campaign posts.
//
// Codes are short-lived and single-use on purpose: they are publicly visible in
// that thread, so a long-lived code would let a stranger comment someone else's
// code from their own account and steal the link.

import { randomInt } from "node:crypto";
import type { createServiceRoleClient } from "@/lib/supabase/server";
import type { SocialPlatform } from "@/lib/server/meta/events";

type AdminClient = NonNullable<ReturnType<typeof createServiceRoleClient>>;

/** Ambiguous glyphs are excluded so a code read off a screen cannot be mistyped. */
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const CODE_PREFIX = "AI-";
const CODE_LENGTH = 5;
const CODE_TTL_MINUTES = 15;

/** Matches a Link Code anywhere in a comment, however the member spaced it. */
const CODE_PATTERN = new RegExp(`${CODE_PREFIX}[${CODE_ALPHABET}]{${CODE_LENGTH}}`, "i");

export function generateLinkCode(): string {
  let body = "";
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    body += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  }
  return `${CODE_PREFIX}${body}`;
}

/** Pull a Link Code out of comment text, normalized to its canonical casing. */
export function findLinkCode(text: string | null | undefined): string | null {
  if (!text) return null;
  const match = CODE_PATTERN.exec(text);
  return match ? match[0].toUpperCase() : null;
}

export interface IssuedLinkCode {
  code: string;
  expiresAt: string;
}

/**
 * Issue a fresh Link Code for a member on one platform.
 * Any earlier unconsumed code for that platform is retired first, so a member
 * who reopens the screen cannot end up with two live codes.
 */
export async function issueLinkCode(
  admin: AdminClient,
  userId: string,
  platform: SocialPlatform,
): Promise<IssuedLinkCode> {
  await admin
    .from("social_link_codes")
    .delete()
    .eq("user_id", userId)
    .eq("platform", platform)
    .is("consumed_at", null);

  const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60_000).toISOString();

  // The code is the primary key, so a collision with a live code is a retry,
  // not an error the member should ever see.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = generateLinkCode();
    const { error } = await admin
      .from("social_link_codes")
      .insert({ code, user_id: userId, platform, expires_at: expiresAt });
    if (!error) return { code, expiresAt };
    if (error.code !== "23505") {
      throw new Error(`Could not issue a link code: ${error.message}`);
    }
  }
  throw new Error("Could not issue a link code after several attempts");
}

export interface LinkResult {
  status: "linked" | "expired" | "unknown_code" | "account_taken";
  userId?: string;
}

/**
 * Redeem a Link Code seen in a comment, binding that social account to the member.
 *
 * The code is claimed atomically *before* the link is written, and stays spent
 * even when linking fails. Once a code has appeared in the public thread it
 * must never be redeemable again: otherwise a stranger could comment the same
 * code from their own account and bind it to the victim's member account.
 * A member whose link fails simply requests a fresh code.
 */
export async function consumeLinkCode(
  admin: AdminClient,
  code: string,
  platform: SocialPlatform,
  externalId: string,
  username: string | null,
): Promise<LinkResult> {
  const nowIso = new Date().toISOString();
  const { data: claimed, error: claimError } = await admin
    .from("social_link_codes")
    .update({ consumed_at: nowIso })
    .eq("code", code)
    .eq("platform", platform)
    .is("consumed_at", null)
    .gt("expires_at", nowIso)
    .select("user_id")
    .maybeSingle();
  if (claimError) throw new Error(`Could not redeem the link code: ${claimError.message}`);

  if (!claimed) {
    // Distinguish expired from unknown/used for logs only; neither links.
    const { data: row } = await admin
      .from("social_link_codes")
      .select("expires_at, consumed_at")
      .eq("code", code)
      .eq("platform", platform)
      .maybeSingle();
    if (row && !row.consumed_at && new Date(row.expires_at).getTime() <= Date.now()) {
      await retireLinkCode(admin, code, platform);
      return { status: "expired" };
    }
    return { status: "unknown_code" };
  }

  const { error: linkError } = await admin.from("social_links").insert({
    user_id: claimed.user_id,
    platform,
    external_id: externalId,
    username,
  });

  if (linkError) {
    // Unique violation: this social account is already bound (now or before)
    // to someone, or this member's slot is taken.
    if (linkError.code === "23505") return { status: "account_taken" };
    throw new Error(`Could not create the social link: ${linkError.message}`);
  }

  return { status: "linked", userId: claimed.user_id };
}

/** Spend a Link Code without linking anything, so it can never be redeemed. */
export async function retireLinkCode(
  admin: AdminClient,
  code: string,
  platform: SocialPlatform,
): Promise<void> {
  await admin
    .from("social_link_codes")
    .update({ consumed_at: new Date().toISOString() })
    .eq("code", code)
    .eq("platform", platform)
    .is("consumed_at", null);
}

/** Find the member behind a platform-scoped author id, if they have linked. */
export async function findLinkedUserId(
  admin: AdminClient,
  platform: SocialPlatform,
  externalId: string,
): Promise<string | null> {
  const { data } = await admin
    .from("social_links")
    .select("user_id")
    .eq("platform", platform)
    .eq("external_id", externalId)
    .maybeSingle();
  return data?.user_id ?? null;
}
