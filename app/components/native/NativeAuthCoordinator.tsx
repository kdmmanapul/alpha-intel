"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { createClient } from "@/lib/supabase/client";
import { getNativeCallbackOrigin, getNativeUrlScheme, isSafeLocalPath } from "@/lib/native/runtime";
import { useNativeRuntime } from "./NativeRuntimeProvider";

function parseNativeCallback(value: string) {
  const url = new URL(value);
  const expectedOrigin = getNativeCallbackOrigin();
  const scheme = getNativeUrlScheme();
  const validHttps = url.protocol === "https:" && url.origin === expectedOrigin && url.pathname === "/auth/native-callback";
  const validScheme = url.protocol === `${scheme}:` && url.hostname === "auth" && url.pathname === "/callback";
  if (!validHttps && !validScheme) return null;
  return url;
}

export default function NativeAuthCoordinator() {
  const { isNative, ready } = useNativeRuntime();
  const router = useRouter();
  const processed = useRef(new Set<string>());

  useEffect(() => {
    if (!ready || !isNative) return;
    let active = true;

    const handleUrl = async (value: string) => {
      if (!active || processed.current.has(value)) return;
      const url = parseNativeCallback(value);
      if (!url) return;
      processed.current.add(value);
      await Browser.close().catch(() => undefined);

      const next = isSafeLocalPath(url.searchParams.get("next"));
      const oauthError = url.searchParams.get("error_description") || url.searchParams.get("error");
      if (oauthError) {
        router.replace(`${next}${next.includes("?") ? "&" : "?"}error=auth_callback_error`);
        return;
      }

      const code = url.searchParams.get("code");
      const supabase = createClient();
      if (!code || !supabase) {
        router.replace(`${next}${next.includes("?") ? "&" : "?"}error=auth_callback_error`);
        return;
      }

      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error || !data.session) {
        router.replace(`${next}${next.includes("?") ? "&" : "?"}error=auth_callback_error`);
        return;
      }

      const isRecovery = url.searchParams.get("flow") === "recovery";
      const hasDiscord = data.session.user.identities?.some((identity) => identity.provider === "discord");
      if (hasDiscord && !isRecovery) {
        await fetch("/api/auth/discord-roles", { method: "POST" }).catch(() => undefined);
      }

      const createdAt = new Date(data.session.user.created_at).getTime();
      const isNewUser = Date.now() - createdAt < 10_000;
      const metadata = data.session.user.user_metadata;
      const params = new URLSearchParams();
      if (hasDiscord && !isRecovery) params.set("discord_login", "true");
      if (isNewUser && metadata?.profile_completed !== true && metadata?.profile_skipped !== true) {
        params.set("complete_profile", "true");
      }
      const separator = next.includes("?") ? "&" : "?";
      router.replace(params.size ? `${next}${separator}${params}` : next);
      router.refresh();
    };

    let listener: Awaited<ReturnType<typeof App.addListener>> | undefined;
    void App.addListener("appUrlOpen", ({ url }) => void handleUrl(url)).then((handle) => {
      listener = handle;
    });
    void App.getLaunchUrl().then((launch) => {
      if (launch?.url) void handleUrl(launch.url);
    });

    return () => {
      active = false;
      void listener?.remove();
    };
  }, [isNative, ready, router]);

  return null;
}
