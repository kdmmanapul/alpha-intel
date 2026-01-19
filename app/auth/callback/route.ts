import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID;

// Role hierarchy (higher index = higher priority)
const ROLE_HIERARCHY = ["user", "moderator", "premium", "admin"];

// Map Discord role IDs to app roles
const DISCORD_ROLE_MAPPING: Record<string, string> = {
  "1462761786196627496": "admin", // Admin role - full access
  "1462757215890047027": "premium", // Premium role - courses access
};

async function syncDiscordRoles(userId: string, providerToken: string) {
  if (!DISCORD_GUILD_ID) {
    console.warn("DISCORD_GUILD_ID not configured, skipping role sync");
    return;
  }

  const serviceClient = createServiceRoleClient();
  if (!serviceClient) {
    console.error("[Role Sync] Service role client not configured");
    return;
  }

  try {
    const response = await fetch(
      `https://discord.com/api/v10/users/@me/guilds/${DISCORD_GUILD_ID}/member`,
      {
        headers: {
          Authorization: `Bearer ${providerToken}`,
        },
      }
    );

    if (!response.ok) {
      console.error("Failed to fetch Discord roles:", await response.text());
      return;
    }

    const memberData = await response.json();
    const discordRoles: string[] = memberData.roles || [];

    console.log("[Role Sync] Discord roles:", discordRoles);

    // Find highest priority role from Discord roles
    let highestDiscordRole = "user";
    let highestPriority = 0;

    for (const [discordRoleId, appRoleName] of Object.entries(
      DISCORD_ROLE_MAPPING
    )) {
      if (discordRoles.includes(discordRoleId)) {
        const priority = ROLE_HIERARCHY.indexOf(appRoleName);
        if (priority > highestPriority) {
          highestPriority = priority;
          highestDiscordRole = appRoleName;
        }
      }
    }

    console.log("[Role Sync] Determined role:", highestDiscordRole);

    // Discord is the source of truth - sync role directly (using service role to bypass RLS)
    const { error } = await serviceClient.from("user_roles").upsert(
      {
        user_id: userId,
        role: highestDiscordRole,
        discord_roles: discordRoles,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (error) {
      console.error("[Role Sync] Failed to upsert user role:", error);
    } else {
      console.log("[Role Sync] Successfully synced role to:", highestDiscordRole);
    }
  } catch (err) {
    console.error("[Role Sync] Error syncing Discord roles:", err);
  }
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();

    if (supabase) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error && data.session) {
        // Sync Discord roles if provider token is available
        if (data.session.provider_token) {
          console.log("[Auth Callback] Syncing Discord roles for user:", data.session.user.id);
          await syncDiscordRoles(data.session.user.id, data.session.provider_token);
        } else {
          console.warn("[Auth Callback] No provider_token available, skipping role sync");
        }

        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}?error=auth_callback_error`);
}
