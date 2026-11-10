"use client";

import { Capacitor } from "@capacitor/core";
import type { AuthError } from "@supabase/supabase-js";
import { getNativeCallbackOrigin, getWebAuthOrigin, isSafeLocalPath } from "@/lib/native/runtime";

export type EmailAuthFlow = "signup" | "recovery";

export const EMAIL_RESEND_COOLDOWN_SECONDS = 60;
const EMAIL_RESEND_TIMESTAMP_KEY = "alpha-intel:email-resend-at";

export function getEmailAuthRedirect({
  flow,
  next,
}: {
  flow: EmailAuthFlow;
  next: string;
}) {
  const safeNext = isSafeLocalPath(next);
  if (Capacitor.isNativePlatform()) {
    const params = new URLSearchParams({ flow, next: safeNext });
    return `${getNativeCallbackOrigin()}/auth/native-callback?${params}`;
  }

  const params = new URLSearchParams({ flow, next: safeNext });
  return `${getWebAuthOrigin()}/auth/confirm?${params}`;
}

export function isEmailNotConfirmedError(error: AuthError) {
  return error.code === "email_not_confirmed" ||
    error.message.toLowerCase().includes("email not confirmed");
}

export function getEmailDeliveryError(error: Pick<AuthError, "code" | "message" | "status">) {
  const message = error.message.toLowerCase();
  if (
    error.status === 429 ||
    error.code === "over_email_send_rate_limit" ||
    message.includes("rate limit") ||
    message.includes("too many")
  ) {
    return "Too many verification emails were requested. Please wait a few minutes and try again.";
  }

  return "We could not send another verification email right now. Please try again shortly.";
}

export function getSignUpError(error: Pick<AuthError, "code" | "message" | "status">) {
  const message = error.message.toLowerCase();
  if (
    error.status === 429 ||
    error.code === "over_email_send_rate_limit" ||
    message.includes("rate limit") ||
    message.includes("sending confirmation") ||
    message.includes("smtp")
  ) {
    return getEmailDeliveryError(error);
  }
  return "We could not create the account with those details. Please review the form and try again.";
}

export function startEmailResendCooldown() {
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(EMAIL_RESEND_TIMESTAMP_KEY, String(Date.now()));
  }
}

export function getEmailResendCooldownSeconds() {
  if (typeof window === "undefined") return 0;
  const sentAt = Number(window.sessionStorage.getItem(EMAIL_RESEND_TIMESTAMP_KEY));
  if (!Number.isFinite(sentAt)) return 0;
  const elapsed = Date.now() - sentAt;
  return Math.max(0, Math.ceil((EMAIL_RESEND_COOLDOWN_SECONDS * 1000 - elapsed) / 1000));
}
