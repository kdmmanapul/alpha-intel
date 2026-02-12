import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";
import { UserRole } from "@/lib/types/roles";

const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID;

/**
 * Sync Discord roles to user_roles table.
 * Only updates the discord_roles array - does NOT change the user's app role.
 * App roles (user, admin, super_admin) are managed separately.
 */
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

    // Check if user already has a role record
    const { data: existingRole } = await serviceClient
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .single();

    // Only update discord_roles, preserve existing app role (or default to 'user')
    const { error } = await serviceClient.from("user_roles").upsert(
      {
        user_id: userId,
        role: existingRole?.role || UserRole.USER,
        discord_roles: discordRoles,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (error) {
      console.error("[Role Sync] Failed to upsert user role:", error);
    } else {
      console.log("[Role Sync] Successfully synced discord_roles");
    }
  } catch (err) {
    console.error("[Role Sync] Error syncing Discord roles:", err);
  }
}

function getOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";

  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  const host = request.headers.get("host");
  if (host && !host.includes("localhost")) {
    return `https://${host}`;
  }

  return process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = getOrigin(request);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (!code) {
    return NextResponse.redirect(`${origin}${next}?error=auth_callback_error`);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.redirect(`${origin}${next}?error=auth_callback_error`);
  }

  // Collect session cookies so we can set them directly on the redirect response.
  // Using cookies() from next/headers does NOT reliably forward cookies onto a
  // NextResponse.redirect(), which caused Discord OAuth sessions to be lost on
  // browser close. This pattern mirrors the middleware approach.
  let sessionCookies: { name: string; value: string; options: CookieOptions }[] =
    [];

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        sessionCookies = cookiesToSet.map(({ name, value, options }) => ({
          name,
          value,
          options,
        }));
      },
    },
  });

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.session) {
    return NextResponse.redirect(`${origin}${next}?error=auth_callback_error`);
  }

  // Ensure user has a role entry (important for Discord users without email)
  const serviceClient = createServiceRoleClient();
  if (serviceClient) {
    const { data: existingRole } = await serviceClient
      .from("user_roles")
      .select("role")
      .eq("user_id", data.session.user.id)
      .single();

    // Create user_roles entry if it doesn't exist
    if (!existingRole) {
      console.log(
        "[Auth Callback] Creating user_roles entry for:",
        data.session.user.id
      );
      await serviceClient.from("user_roles").insert({
        user_id: data.session.user.id,
        role: UserRole.USER,
        discord_roles: [],
      });
    }
  }

  // Sync Discord roles if provider token is available
  if (data.session.provider_token) {
    console.log(
      "[Auth Callback] Syncing Discord roles for user:",
      data.session.user.id
    );
    await syncDiscordRoles(data.session.user.id, data.session.provider_token);
  } else {
    console.warn(
      "[Auth Callback] No provider_token available, skipping role sync"
    );
  }

  // Detect new user: Check if created_at is within last 10 seconds
  const createdAt = new Date(data.session.user.created_at).getTime();
  const now = Date.now();
  const isNewUser = now - createdAt < 10000;
  const hasCompletedProfile =
    data.session.user.user_metadata?.profile_completed === true;
  const hasSkippedProfile =
    data.session.user.user_metadata?.profile_skipped === true;

  // Only show profile completion for new OAuth users who haven't completed or skipped
  const shouldCompleteProfile =
    isNewUser && !hasCompletedProfile && !hasSkippedProfile;

  console.log("[Auth Callback] New user check:", {
    isNewUser,
    hasCompletedProfile,
    hasSkippedProfile,
    shouldCompleteProfile,
  });

  // Build redirect URL with appropriate params
  const isDiscordLogin =
    data.session.user.app_metadata?.provider === "discord";
  const params = new URLSearchParams();

  if (shouldCompleteProfile) {
    params.set("complete_profile", "true");
  }
  if (isDiscordLogin) {
    params.set("discord_login", "true");
  }

  const queryString = params.toString();
  const redirectPath = queryString ? `${next}?${queryString}` : next;

  // Set session cookies directly on the redirect response so they persist
  const response = NextResponse.redirect(`${origin}${redirectPath}`);
  sessionCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });

  return response;
}
