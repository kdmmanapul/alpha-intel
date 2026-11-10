import type { User } from "@supabase/supabase-js";

/**
 * The member's Discord user ID, taken only from the OAuth identity Supabase
 * verified with Discord.
 *
 * Never fall back to `user_metadata` (e.g. `provider_id`): members can rewrite
 * it with `supabase.auth.updateUser`, which would let them claim another
 * member's Discord roles.
 */
export function getVerifiedDiscordUserId(
  user: Pick<User, "identities"> | null | undefined,
): string | null {
  const identity = user?.identities?.find((i) => i.provider === "discord");
  return identity?.id ?? null;
}
