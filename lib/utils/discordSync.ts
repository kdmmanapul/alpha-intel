import { createServiceRoleClient } from "@/lib/supabase/server";
import { UserRole } from "@/lib/types/roles";

const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID;
const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;

/**
 * Fetch a guild member's roles using the Discord Bot token.
 * This is more reliable than using the user's OAuth provider_token,
 * which Supabase often doesn't return after exchangeCodeForSession.
 */
async function fetchDiscordMemberRoles(
  discordUserId: string
): Promise<string[] | null> {
  // Discord snowflakes are 17-20 digit integers; anything else must never be
  // interpolated into the Discord API path.
  if (!/^d{17,20}$/.test(discordUserId)) {
    console.warn("[Discord Sync] Ignoring malformed Discord user id");
    return null;
  }

  if (!DISCORD_GUILD_ID) {
    console.warn("[Discord Sync] DISCORD_GUILD_ID not configured");
    return null;
  }

  if (!DISCORD_BOT_TOKEN) {
    console.error(
      "[Discord Sync] DISCORD_BOT_TOKEN not configured - cannot fetch roles"
    );
    return null;
  }

  const response = await fetch(
    `https://discord.com/api/v10/guilds/${DISCORD_GUILD_ID}/members/${discordUserId}`,
    {
      headers: {
        Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error(
      `[Discord Sync] Failed to fetch member ${discordUserId}:`,
      response.status,
      errorText
    );
    return null;
  }

  const memberData = await response.json();
  return memberData.roles || [];
}

/**
 * Sync Discord roles for a user into the user_roles table.
 * Uses a Discord Bot token to reliably fetch guild member roles.
 * Only updates discord_roles - does NOT change the user's app role.
 */
export async function syncDiscordRolesForUser(
  supabaseUserId: string,
  discordUserId: string
): Promise<boolean> {
  const serviceClient = createServiceRoleClient();
  if (!serviceClient) {
    console.error("[Discord Sync] Service role client not configured");
    return false;
  }

  try {
    const discordRoles = await fetchDiscordMemberRoles(discordUserId);
    if (discordRoles === null) {
      return false;
    }

    console.log("[Discord Sync] Fetched roles:", discordRoles);

    const { data: existingRole } = await serviceClient
      .from("user_roles")
      .select("role")
      .eq("user_id", supabaseUserId)
      .single();

    const { error } = await serviceClient.from("user_roles").upsert(
      {
        user_id: supabaseUserId,
        role: existingRole?.role || UserRole.USER,
        discord_roles: discordRoles,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (error) {
      console.error("[Discord Sync] Failed to upsert user role:", error);
      return false;
    }

    console.log("[Discord Sync] Successfully synced discord_roles");
    return true;
  } catch (err) {
    console.error("[Discord Sync] Error syncing Discord roles:", err);
    return false;
  }
}
