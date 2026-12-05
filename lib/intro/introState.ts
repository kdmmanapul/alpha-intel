// First-launch app intro ("What is Alpha Intel?"): when it shows, and whether
// this device has already seen it. Pure, so it can be tested without a browser.

import type { AppSurface } from "@/lib/native/runtime";

/** Bump the version to show a redesigned intro to everyone once more. */
export const INTRO_SEEN_KEY = "alpha-intel:intro-seen:v1";
export const INTRO_REPLAY_EVENT = "alpha-intel:intro-replay";

const INTRO_SURFACES: readonly AppSurface[] = ["mobile_web", "native_android", "native_ios"];

// Pages where a full-screen overlay would get in the way: sign-in and the
// email-link callbacks, and the legal and offline pages people reach directly.
const NO_INTRO_PREFIXES = ["/auth", "/account-deletion", "/privacy-policy", "/terms-of-use", "/offline"];

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    // Access can throw when storage is blocked (private mode, disabled cookies).
    return null;
  }
}

export function hasSeenIntro(): boolean {
  try {
    return storage()?.getItem(INTRO_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  try {
    storage()?.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    // Storage full or blocked: the intro may show again next launch, which is harmless.
  }
}

/** Ask the mounted intro to open again (Profile → "Show app intro again"). */
export function requestIntroReplay(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(INTRO_REPLAY_EVENT));
}

/** Phones only (mobile browser and the native apps), and never over the pages above. */
export function shouldShowIntro(surface: AppSurface, pathname: string | null | undefined): boolean {
  if (!INTRO_SURFACES.includes(surface)) return false;
  const path = pathname || "/";
  return !NO_INTRO_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}
