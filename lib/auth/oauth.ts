"use client";

import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getNativeCallbackOrigin, getWebAuthOrigin, isSafeLocalPath } from "@/lib/native/runtime";
import { OAUTH_SCOPES, type OAuthProviderId } from "@/lib/auth/providers";

interface OAuthOptions {
  supabase: SupabaseClient;
  provider: OAuthProviderId;
  next?: string;
  linkIdentity?: boolean;
  scopes?: string;
}

/**
 * Start a Discord or Apple OAuth sign-in (or identity link).
 *
 * Both providers share one redirect path: the web returns through
 * `/auth/callback`, the app through `/auth/native-callback` (PKCE, finished by
 * NativeAuthCoordinator). Apple answers Supabase with a form_post, but Supabase
 * still hands us back an ordinary `?code=` redirect, so nothing downstream is
 * provider-specific.
 */
export async function launchOAuth({
  supabase,
  provider,
  next = "/",
  linkIdentity = false,
  scopes = OAUTH_SCOPES[provider],
}: OAuthOptions) {
  const safeNext = isSafeLocalPath(next);
  const native = Capacitor.isNativePlatform();
  const redirectTo = native
    ? `${getNativeCallbackOrigin()}/auth/native-callback?next=${encodeURIComponent(safeNext)}`
    : `${getWebAuthOrigin()}/auth/callback?next=${encodeURIComponent(safeNext)}`;
  const options = { redirectTo, scopes, skipBrowserRedirect: native };

  const result = linkIdentity
    ? await supabase.auth.linkIdentity({ provider, options })
    : await supabase.auth.signInWithOAuth({ provider, options });

  if (result.error) throw result.error;
  if (native) {
    if (!result.data.url) throw new Error("Authentication URL was not returned");
    if (!Capacitor.isPluginAvailable("Browser")) {
      throw new Error("This Alpha Intel app is outdated. Install the latest APK, then try again.");
    }
    await Browser.open({
      url: result.data.url,
      presentationStyle: "fullscreen",
      toolbarColor: "#090B09",
    });
  }

  return result;
}

export async function openExternalUrl(url: string) {
  const parsed = new URL(url);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only HTTP and HTTPS links can be opened");
  }
  if (Capacitor.isNativePlatform()) {
    if (!Capacitor.isPluginAvailable("Browser")) {
      throw new Error("This Alpha Intel app is outdated. Install the latest APK, then try again.");
    }
    await Browser.open({ url: parsed.toString(), presentationStyle: "fullscreen" });
    return;
  }
  window.open(parsed.toString(), "_blank", "noopener,noreferrer");
}
