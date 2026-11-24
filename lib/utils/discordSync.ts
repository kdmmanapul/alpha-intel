import { createServiceRoleClient } from "@/lib/supabase/server";
import { UserRole } from "@/lib/types/roles";

const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID;
const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;

// Discord snowflakes are 17-20 digit integers; anything else must never be
// interpolated into the Discord API path.
const DISCORD_SNOWFLAKE = /^\d{17,20}$/;

// Discord's JSON error code for "Unknown Member": the user is not in the guild.
const DISCORD_UNKNOWN_MEMBER = 10007;

export function isDiscordSnowflake(value: string): boolean {
  return DISCORD_SNOWFLAKE.test(value);
}

type MemberRolesResult =
  | { status: "ok"; roles: string[] }
  | { status: "not_member" }
  | { status: "error" };

export type DiscordRoleSyncResult = "synced" | "not_member" | "error";

/**
 * Fetch a guild member's roles using the Discord Bot token.
 * This is more reliable than using the user's OAuth provider_token,
 * which Supabase often doesn't return after exchangeCodeForSession.
 */
async function fetchDiscordMemberRoles(discordUserId: string): Promise<MemberRolesResult> {
  if (!isDiscordSnowflake(discordUserId)) {
    console.warn("[Discord Sync] Ignoring malformed Discord user id");
    return { status: "error" };
  }

  if (!DISCORD_GUILD_ID) {
    console.warn("[Discord Sync] DISCORD_GUILD_ID not configured");
    return { status: "error" };
  }

  if (!DISCORD_BOT_TOKEN) {
    console.error("[Discord Sync] DISCORD_BOT_TOKEN not configured - cannot fetch roles");
    return { status: "error" };
  }

  const response = await fetch(
    `https://discord.com/api/v10/guilds/${DISCORD_GUILD_ID}/members/${discordUserId}`,
    { headers: { Authorization: `Bot ${DISCORD_BOT_TOKEN}` }, cache: "no-store" },
  );

  if (!response.ok) {
    const errorText = await response.text();
    if (response.status === 404) {
      let code: unknown;
      try {
        code = JSON.parse(errorText)?.code;
      } catch {
        code = undefined;
      }
      if (code === DISCORD_UNKNOWN_MEMBER) return { status: "not_member" };
    }
    console.error(
      `[Discord Sync] Failed to fetch member ${discordUserId}:`,
      response.status,
      errorText,
    );
    return { status: "error" };
  }

  const memberData = await response.json();
  return { status: "ok", roles: Array.isArray(memberData.roles) ? memberData.roles : [] };
}

/**
 * Sync Discord roles for a user into the user_roles table.
 * Uses a Discord Bot token to reliably fetch guild member roles.
 * Only updates discord_roles - does NOT change the user's app role.
 *
 * A user who is not in the guild has their stored roles cleared, so leaving the
 * server also removes member access.
 */
export async function syncDiscordRolesForUser(
  supabaseUserId: string,
  discordUserId: string,
): Promise<DiscordRoleSyncResult> {
  const serviceClient = createServiceRoleClient();
  if (!serviceClient) {
    console.error("[Discord Sync] Service role client not configured");
    return "error";
  }

  try {
    const member = await fetchDiscordMemberRoles(discordUserId);
    if (member.status === "error") return "error";
    const discordRoles = member.status === "ok" ? member.roles : [];

    const { data: existingRole } = await serviceClient
      .from("user_roles")
      .select("role")
      .eq("user_id", supabaseUserId)
      .maybeSingle();

    const { error } = await serviceClient.from("user_roles").upsert(
      {
        user_id: supabaseUserId,
        role: existingRole?.role || UserRole.USER,
        discord_roles: discordRoles,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );

    if (error) {
      console.error("[Discord Sync] Failed to upsert user role:", error);
      return "error";
    }

    return member.status === "ok" ? "synced" : "not_member";
  } catch (err) {
    console.error("[Discord Sync] Error syncing Discord roles:", err);
    return "error";
  }
}
