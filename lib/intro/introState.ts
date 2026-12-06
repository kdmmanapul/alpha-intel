// App intro ("What is Alpha Intel?"): when it opens, how it is shown, and what
// this browser remembers about it. Pure, so it can be tested without a browser.
//
// - Phones (mobile browser and the native apps): full screen, once per device.
// - Desktop: a popup with a "Don't show this again" box. It comes back once per
//   browser session until the box is ticked.

import type { AppSurface } from "@/lib/native/runtime";

/** Bump the version to show a redesigned intro to everyone once more. */
export const INTRO_SEEN_KEY = "alpha-intel:intro-seen:v1";
/** sessionStorage: the desktop popup already opened in this browser session. */
export const INTRO_SESSION_KEY = "alpha-intel:intro-shown-session:v1";
export const INTRO_REPLAY_EVENT = "alpha-intel:intro-replay";
export const INTRO_CLOSED_EVENT = "alpha-intel:intro-closed";

export type IntroMode = "fullscreen" | "popup";

// Pages where the intro would get in the way: sign-in and the email-link
// callbacks, and the legal and offline pages people reach directly.
const NO_INTRO_PREFIXES = ["/auth", "/account-deletion", "/privacy-policy", "/terms-of-use", "/offline"];

type StorageName = "localStorage" | "sessionStorage";

function storage(name: StorageName): Storage | null {
  try {
    return typeof window === "undefined" ? null : window[name];
  } catch {
    // Access can throw when storage is blocked (private mode, disabled cookies).
    return null;
  }
}

function readFlag(name: StorageName, key: string): boolean {
  try {
    return storage(name)?.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeFlag(name: StorageName, key: string, on: boolean): void {
  try {
    const store = storage(name);
    if (on) store?.setItem(key, "1");
    else store?.removeItem(key);
  } catch {
    // Storage full or blocked: the intro may show again, which is harmless.
  }
}

/** Seen on a phone, or "Don't show this again" ticked on desktop. */
export function hasSeenIntro(): boolean {
  return readFlag("localStorage", INTRO_SEEN_KEY);
}

export function markIntroSeen(): void {
  writeFlag("localStorage", INTRO_SEEN_KEY, true);
}

/** Desktop: "Don't show this again" unticked, so it comes back next session. */
export function clearIntroSeen(): void {
  writeFlag("localStorage", INTRO_SEEN_KEY, false);
}

export function hasShownIntroThisSession(): boolean {
  return readFlag("sessionStorage", INTRO_SESSION_KEY);
}

export function markIntroShownThisSession(): void {
  writeFlag("sessionStorage", INTRO_SESSION_KEY, true);
}

export function introModeFor(surface: AppSurface): IntroMode {
  return surface === "desktop_web" ? "popup" : "fullscreen";
}

export function isIntroAllowedOn(pathname: string | null | undefined): boolean {
  const path = pathname || "/";
  return !NO_INTRO_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/** Whether the intro opens by itself when the app loads on this page. */
export function shouldAutoOpenIntro(
  surface: AppSurface,
  pathname: string | null | undefined,
  memory: { seen: boolean; shownThisSession: boolean },
): boolean {
  if (!isIntroAllowedOn(pathname) || memory.seen) return false;
  return introModeFor(surface) === "fullscreen" || !memory.shownThisSession;
}

/** What closing the intro remembers. On desktop it follows the tick box. */
export function rememberIntroClosed(mode: IntroMode, dontShowAgain: boolean): void {
  if (mode === "fullscreen" || dontShowAgain) markIntroSeen();
  else clearIntroSeen();
}

/** Ask the mounted intro to open again (Profile → "Show app intro again"). */
export function requestIntroReplay(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(INTRO_REPLAY_EVENT));
}

// Other first-visit popups (the home page's featured articles) wait for the
// intro so the two never stack.
let introOpen = false;

export function setIntroOpen(open: boolean): void {
  const wasOpen = introOpen;
  introOpen = open;
  if (wasOpen && !open && typeof window !== "undefined") {
    window.dispatchEvent(new Event(INTRO_CLOSED_EVENT));
  }
}

export function isIntroOpen(): boolean {
  return introOpen;
}

/** Runs `callback` now if the intro is closed, otherwise once it closes. Returns a cancel function. */
export function whenIntroClosed(callback: () => void): () => void {
  if (!introOpen || typeof window === "undefined") {
    callback();
    return () => undefined;
  }
  const onClosed = () => callback();
  window.addEventListener(INTRO_CLOSED_EVENT, onClosed, { once: true });
  return () => window.removeEventListener(INTRO_CLOSED_EVENT, onClosed);
}
