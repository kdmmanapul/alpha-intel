import type { User } from "@supabase/supabase-js";

/**
 * OAuth providers members can sign in with.
 *
 * Discord is the membership provider (role sync, verification). Apple exists
 * because App Store guideline 4.8 requires Sign in with Apple wherever another
 * third-party login is offered; an Apple account never carries Discord roles
 * until the member links Discord separately.
 */
export type OAuthProviderId = "discord" | "apple";

export const OAUTH_SCOPES: Record<OAuthProviderId, string> = {
  discord: "identify email guilds.members.read",
  // Apple only ever returns the name on the very first authorization, and the
  // email may be a private relay address (…@privaterelay.appleid.com).
  apple: "name email",
};

export const OAUTH_PROVIDER_LABEL: Record<OAuthProviderId, string> = {
  discord: "Discord",
  apple: "Apple",
};

/**
 * Sign in with Apple stays hidden until the provider is configured in Supabase,
 * so a half-configured deploy never shows a button that cannot work.
 * `NEXT_PUBLIC_*` is inlined at build time, so changing it needs a rebuild.
 */
export function isAppleSignInEnabled(
  flag: string | undefined = process.env.NEXT_PUBLIC_ENABLE_APPLE_SIGNIN,
): boolean {
  return flag === "true";
}

/** Providers whose brand-new accounts are offered the profile-completion form. */
const PROFILE_PROMPT_PROVIDERS = new Set<string>(["discord", "apple"]);

/** A sign-up created within this window counts as "just created". */
const NEW_USER_WINDOW_MS = 10_000;

/**
 * Whether to offer the (skippable) profile-completion form after an OAuth sign-in.
 *
 * Email sign-ups fill these fields on the register form. Discord and Apple
 * sign-ups skip that form, so a brand-new account from either is prompted once.
 * Recovery sessions and members who already completed or skipped it never are.
 */
export function shouldPromptProfileCompletion(
  user: Pick<User, "app_metadata" | "user_metadata" | "created_at">,
  { isRecovery = false, now = Date.now() }: { isRecovery?: boolean; now?: number } = {},
): boolean {
  if (isRecovery) return false;
  const provider = user.app_metadata?.provider;
  if (typeof provider !== "string" || !PROFILE_PROMPT_PROVIDERS.has(provider)) return false;
  const createdAt = new Date(user.created_at).getTime();
  if (!Number.isFinite(createdAt) || now - createdAt >= NEW_USER_WINDOW_MS) return false;
  const metadata = user.user_metadata ?? {};
  return metadata.profile_completed !== true && metadata.profile_skipped !== true;
}
