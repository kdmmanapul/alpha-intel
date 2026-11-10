"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { getNativeCallbackOrigin, getNativeUrlScheme, isSafeLocalPath } from "@/lib/native/runtime";
import { useNativeRuntime } from "./NativeRuntimeProvider";
import { useAuthContext } from "@/app/components/auth/AuthProvider";

function parseNativeCallback(value: string) {
  const url = new URL(value);
  const expectedOrigin = getNativeCallbackOrigin();
  const scheme = getNativeUrlScheme();
  const validHttps = url.protocol === "https:" && url.origin === expectedOrigin && url.pathname === "/auth/native-callback";
  const validScheme = url.protocol === `${scheme}:` && url.hostname === "auth" && url.pathname === "/callback";
  if (!validHttps && !validScheme) return null;
  return url;
}

// Only the email flows this app sends. Any app or site can open our deep link,
// so accepting magiclink/invite/email_change would let a crafted link sign the
// device into an attacker's account.
const EMAIL_OTP_TYPES = new Set<EmailOtpType>(["email", "signup", "recovery"]);

export default function NativeAuthCoordinator() {
  const { isNative, ready } = useNativeRuntime();
  const router = useRouter();
  const processed = useRef(new Set<string>());
  const processing = useRef(new Set<string>());
  const { refreshSession } = useAuthContext();

  useEffect(() => {
    if (!ready || !isNative) return;
    let active = true;

    const handleUrl = async (value: string) => {
      if (!active || processed.current.has(value) || processing.current.has(value)) return;
      const url = parseNativeCallback(value);
      if (!url) return;
      processing.current.add(value);
      try {
        await Browser.close().catch(() => undefined);

        const next = isSafeLocalPath(url.searchParams.get("next"));
        const oauthError = url.searchParams.get("error_description") || url.searchParams.get("error");
        if (oauthError) {
          const params = new URLSearchParams({ error: "auth_callback_error" });
          const errorCode = url.searchParams.get("error_code");
          if (errorCode && /^[a-z0-9_]+$/i.test(errorCode)) params.set("error_code", errorCode);
          router.replace(`${next}${next.includes("?") ? "&" : "?"}${params}`);
          processed.current.add(value);
          return;
        }

        const supabase = createClient();
        if (!supabase) {
          router.replace(`${next}${next.includes("?") ? "&" : "?"}error=auth_callback_error`);
          return;
        }

        const tokenHash = url.searchParams.get("token_hash");
        const requestedType = url.searchParams.get("type") as EmailOtpType | null;
        const code = url.searchParams.get("code");
        const previousSession = (await supabase.auth.getSession()).data.session;
        let result = tokenHash && requestedType && EMAIL_OTP_TYPES.has(requestedType)
          ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: requestedType })
          : code
            ? await supabase.auth.exchangeCodeForSession(code)
            : null;

        // A deep link must never silently swap the signed-in member into a
        // different account. Put the previous session back and report it.
        const verifiedUserId = result?.data?.session?.user.id;
        if (previousSession && verifiedUserId && verifiedUserId !== previousSession.user.id) {
          await supabase.auth.setSession({
            access_token: previousSession.access_token,
            refresh_token: previousSession.refresh_token,
          });
          router.replace(`${next}${next.includes("?") ? "&" : "?"}error=auth_callback_error&error_code=already_signed_in`);
          processed.current.add(value);
          return;
        }

        if (result?.error && code && !tokenHash) {
          const existing = await supabase.auth.getSession();
          if (existing.data.session) {
            result = { data: { session: existing.data.session, user: existing.data.session.user }, error: null };
          }
        }

        if (!result || result.error || !result.data.session) {
          router.replace(`${next}${next.includes("?") ? "&" : "?"}error=auth_callback_error`);
          return;
        }
        const session = result.data.session;

        const isRecovery = url.searchParams.get("flow") === "recovery";
        const isSignupConfirmation = url.searchParams.get("flow") === "signup";
        const hasDiscord = session.user.identities?.some((identity) => identity.provider === "discord");
        if (hasDiscord && !isRecovery) {
          await fetch("/api/auth/discord-roles", { method: "POST" }).catch(() => undefined);
        }
        await refreshSession();

        const createdAt = new Date(session.user.created_at).getTime();
        const isNewUser = Date.now() - createdAt < 10_000;
        const metadata = session.user.user_metadata;
        const params = new URLSearchParams();
        if (isRecovery) params.set("recovery_session", "true");
        if (hasDiscord && !isRecovery) params.set("discord_login", "true");
        if (isSignupConfirmation) params.set("email_confirmed", "true");
        if (hasDiscord && !isRecovery && isNewUser && metadata?.profile_completed !== true && metadata?.profile_skipped !== true) {
          params.set("complete_profile", "true");
        }
        const separator = next.includes("?") ? "&" : "?";
        router.replace(params.size ? `${next}${separator}${params}` : next);
        router.refresh();
        processed.current.add(value);
      } catch {
        const next = isSafeLocalPath(url.searchParams.get("next"));
        router.replace(`${next}${next.includes("?") ? "&" : "?"}error=auth_callback_error&error_code=temporary_failure`);
      } finally {
        processing.current.delete(value);
      }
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
  }, [isNative, ready, refreshSession, router]);

  return null;
}
