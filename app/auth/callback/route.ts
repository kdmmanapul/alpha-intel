import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";
import { UserRole } from "@/lib/types/roles";
import { syncDiscordRolesForUser } from "@/lib/utils/discordSync";
import { getVerifiedDiscordUserId } from "@/lib/auth/discordIdentity";
import { shouldPromptProfileCompletion } from "@/lib/auth/providers";
import { getSafeRedirectPath, getTrustedOrigin } from "@/lib/server/redirects";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = getTrustedOrigin(request.url);
  const code = searchParams.get("code");
  const next = getSafeRedirectPath(searchParams.get("next"));
  const flow = searchParams.get("flow");

  const redirectWithAuthError = (errorCode?: string | null) => {
    const params = new URLSearchParams({ error: "auth_callback_error" });
    if (errorCode && /^[a-z0-9_]+$/i.test(errorCode)) {
      params.set("error_code", errorCode);
    }
    const separator = next.includes("?") ? "&" : "?";
    return NextResponse.redirect(`${origin}${next}${separator}${params}`);
  };

  if (!code) {
    return redirectWithAuthError(searchParams.get("error_code"));
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return redirectWithAuthError();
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
    return redirectWithAuthError(error?.code);
  }

  // Ensure user has a role entry (important for Discord users without email)
  const serviceClient = createServiceRoleClient();
  if (serviceClient) {
    const { data: existingRole } = await serviceClient
      .from("user_roles")
      .select("role")
      .eq("user_id", data.session.user.id)
      .single();

    if (!existingRole) {
      console.log(
        "[Auth Callback] Creating user_roles entry for:",
        data.session.user.id
      );
      const { error: insertError } = await serviceClient
        .from("user_roles")
        .insert({
          user_id: data.session.user.id,
          role: UserRole.USER,
          discord_roles: [],
        });

      if (insertError) {
        console.error(
          "[Auth Callback] Failed to create user_roles entry:",
          insertError
        );
      }
    }
  } else {
    console.error(
      "[Auth Callback] Service role client not configured - cannot create user_roles"
    );
  }

  // Sync Discord roles using bot token (reliable, doesn't depend on provider_token)
  const isRecovery = flow === "recovery";
  const isSignupConfirmation = flow === "signup";
  // Only the Discord identity Supabase verified is trusted (never user_metadata,
  // which members can edit). This also covers email accounts that later linked
  // Discord, whose app_metadata.provider stays "email". Sign in with Apple
  // accounts have no Discord identity until they link one, so they are skipped
  // here and hold no Discord roles.
  const discordUserId = getVerifiedDiscordUserId(data.session.user);

  if (discordUserId && !isRecovery) {
    console.log(
      "[Auth Callback] Syncing Discord roles for user:",
      data.session.user.id,
      "discord_id:",
      discordUserId
    );
    await syncDiscordRolesForUser(data.session.user.id, discordUserId);
  } else {
    console.warn(
      "[Auth Callback] Not a Discord user or missing Discord ID, skipping role sync"
    );
  }

  // Brand-new Discord or Apple sign-ups skipped the register form, so offer the
  // (skippable) profile-completion form once. Apple may hide the email behind a
  // private relay and sends the name only on the first authorization; neither
  // is needed here, because the form never asks for email or legal name.
  const shouldCompleteProfile = shouldPromptProfileCompletion(data.session.user, {
    isRecovery,
  });

  // Build redirect URL with appropriate params
  const isDiscordLogin =
    data.session.user.app_metadata?.provider === "discord";
  const params = new URLSearchParams();

  if (isRecovery) {
    params.set("recovery_session", "true");
  }
  if (shouldCompleteProfile) {
    params.set("complete_profile", "true");
  }
  if (isDiscordLogin) {
    params.set("discord_login", "true");
  }
  if (isSignupConfirmation) {
    params.set("email_confirmed", "true");
  }

  const queryString = params.toString();
  const redirectPath = queryString
    ? `${next}${next.includes("?") ? "&" : "?"}${queryString}`
    : next;

  // Set session cookies directly on the redirect response so they persist
  const response = NextResponse.redirect(`${origin}${redirectPath}`);
  sessionCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });

  return response;
}
