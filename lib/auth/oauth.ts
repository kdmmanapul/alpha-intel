"use client";

import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import type { Provider, SupabaseClient } from "@supabase/supabase-js";
import { getNativeCallbackOrigin, isSafeLocalPath } from "@/lib/native/runtime";

const DISCORD_SCOPES = "identify email guilds.members.read";

interface OAuthOptions {
  supabase: SupabaseClient;
  provider: Provider;
  next?: string;
  linkIdentity?: boolean;
  scopes?: string;
}

export async function launchOAuth({
  supabase,
  provider,
  next = "/",
  linkIdentity = false,
  scopes = provider === "discord" ? DISCORD_SCOPES : undefined,
}: OAuthOptions) {
  const safeNext = isSafeLocalPath(next);
  const native = Capacitor.isNativePlatform();
  const redirectTo = native
    ? `${getNativeCallbackOrigin()}/auth/native-callback?next=${encodeURIComponent(safeNext)}`
    : `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;
  const options = { redirectTo, scopes, skipBrowserRedirect: native };

  const result = linkIdentity
    ? await supabase.auth.linkIdentity({ provider, options })
    : await supabase.auth.signInWithOAuth({ provider, options });

  if (result.error) throw result.error;
  if (native) {
    if (!result.data.url) throw new Error("Authentication URL was not returned");
    await Browser.open({
      url: result.data.url,
      presentationStyle: "fullscreen",
      toolbarColor: "#090B09",
    });
  }

  return result;
}

export function getAuthEmailRedirect(next: string) {
  const safeNext = isSafeLocalPath(next);
  return Capacitor.isNativePlatform()
    ? `${getNativeCallbackOrigin()}/auth/native-callback?flow=recovery&next=${encodeURIComponent(safeNext)}`
    : `${window.location.origin}${safeNext}`;
}

export async function openExternalUrl(url: string) {
  const parsed = new URL(url);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only HTTP and HTTPS links can be opened");
  }
  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url: parsed.toString(), presentationStyle: "fullscreen" });
    return;
  }
  window.open(parsed.toString(), "_blank", "noopener,noreferrer");
}
