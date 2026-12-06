import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  INTRO_CLOSED_EVENT,
  INTRO_REPLAY_EVENT,
  INTRO_SEEN_KEY,
  INTRO_SESSION_KEY,
  hasSeenIntro,
  hasShownIntroThisSession,
  introModeFor,
  isIntroAllowedOn,
  isIntroOpen,
  markIntroSeen,
  markIntroShownThisSession,
  rememberIntroClosed,
  requestIntroReplay,
  setIntroOpen,
  shouldAutoOpenIntro,
  whenIntroClosed,
} from "../lib/intro/introState.ts";
import { INTRO_SLIDES } from "../app/components/intro/introSlides.ts";

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");

function withWindow(win, run) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { value: win, configurable: true, writable: true });
  try {
    return run();
  } finally {
    if (original) Object.defineProperty(globalThis, "window", original);
    else delete globalThis.window;
  }
}

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    data,
  };
}

function eventWindow() {
  const target = new EventTarget();
  return {
    localStorage: memoryStorage(),
    sessionStorage: memoryStorage(),
    addEventListener: target.addEventListener.bind(target),
    removeEventListener: target.removeEventListener.bind(target),
    dispatchEvent: target.dispatchEvent.bind(target),
  };
}

const fresh = { seen: false, shownThisSession: false };

// --- How and when the intro opens ----------------------------------------------

test("phones get the full-screen intro, desktop gets the popup", () => {
  assert.equal(introModeFor("mobile_web"), "fullscreen");
  assert.equal(introModeFor("native_android"), "fullscreen");
  assert.equal(introModeFor("native_ios"), "fullscreen");
  assert.equal(introModeFor("desktop_web"), "popup");
});

test("phones: once per device", () => {
  for (const surface of ["mobile_web", "native_android", "native_ios"]) {
    assert.equal(shouldAutoOpenIntro(surface, "/", fresh), true, surface);
    assert.equal(shouldAutoOpenIntro(surface, "/", { seen: true, shownThisSession: false }), false, surface);
    // The session flag is a desktop rule only.
    assert.equal(shouldAutoOpenIntro(surface, "/", { seen: false, shownThisSession: true }), true, surface);
  }
});

test("desktop: once per session until \"Don't show this again\" is ticked", () => {
  assert.equal(shouldAutoOpenIntro("desktop_web", "/", fresh), true);
  assert.equal(shouldAutoOpenIntro("desktop_web", "/", { seen: false, shownThisSession: true }), false);
  assert.equal(shouldAutoOpenIntro("desktop_web", "/", { seen: true, shownThisSession: false }), false);
});

test("the intro never opens over sign-in, legal or offline pages", () => {
  for (const blocked of [
    "/auth",
    "/auth/callback",
    "/auth/confirm",
    "/auth/reset-password",
    "/account-deletion",
    "/privacy-policy",
    "/terms-of-use",
    "/offline",
  ]) {
    assert.equal(isIntroAllowedOn(blocked), false, blocked);
    assert.equal(shouldAutoOpenIntro("native_android", blocked, fresh), false, blocked);
    assert.equal(shouldAutoOpenIntro("desktop_web", blocked, fresh), false, blocked);
  }
  for (const allowed of ["/", "/trades", "/daily-quests", "/profile", "/authors", "/offline-events"]) {
    assert.equal(isIntroAllowedOn(allowed), true, allowed);
  }
  assert.equal(isIntroAllowedOn(null), true);
});

// --- What closing remembers ------------------------------------------------------

test("closing on a phone always remembers; on desktop it follows the tick box", () => {
  const win = eventWindow();
  withWindow(win, () => {
    rememberIntroClosed("fullscreen", false);
    assert.equal(win.localStorage.data.get(INTRO_SEEN_KEY), "1");

    win.localStorage.data.clear();
    rememberIntroClosed("popup", false);
    assert.equal(hasSeenIntro(), false);
    rememberIntroClosed("popup", true);
    assert.equal(hasSeenIntro(), true);
    // Replayed from Profile and unticked: it comes back next session.
    rememberIntroClosed("popup", false);
    assert.equal(hasSeenIntro(), false);

    assert.equal(hasShownIntroThisSession(), false);
    markIntroShownThisSession();
    assert.equal(win.sessionStorage.data.get(INTRO_SESSION_KEY), "1");
    assert.equal(hasShownIntroThisSession(), true);
  });
  assert.equal(INTRO_SEEN_KEY, "alpha-intel:intro-seen:v1");
});

test("blocked storage never throws (private mode, disabled cookies)", () => {
  const throwing = {
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      throw new Error("QuotaExceededError");
    },
    removeItem() {
      throw new Error("SecurityError");
    },
  };
  withWindow({ localStorage: throwing, sessionStorage: throwing }, () => {
    assert.equal(hasSeenIntro(), false);
    assert.equal(hasShownIntroThisSession(), false);
    assert.doesNotThrow(() => rememberIntroClosed("popup", false));
    assert.doesNotThrow(() => rememberIntroClosed("popup", true));
    assert.doesNotThrow(() => markIntroShownThisSession());
  });

  const blockedGetter = {};
  for (const name of ["localStorage", "sessionStorage"]) {
    Object.defineProperty(blockedGetter, name, {
      get() {
        throw new Error("SecurityError");
      },
    });
  }
  withWindow(blockedGetter, () => {
    assert.equal(hasSeenIntro(), false);
    assert.doesNotThrow(() => markIntroSeen());
    assert.doesNotThrow(() => markIntroShownThisSession());
  });

  // Server render: no window at all.
  assert.equal(hasSeenIntro(), false);
  assert.doesNotThrow(() => markIntroSeen());
  assert.doesNotThrow(() => requestIntroReplay());
});

test("replay dispatches the event the intro listens for", () => {
  const events = [];
  withWindow({ dispatchEvent: (event) => events.push(event.type) }, () => requestIntroReplay());
  assert.deepEqual(events, [INTRO_REPLAY_EVENT]);
  assert.match(read("app/components/intro/AppIntro.tsx"), /addEventListener\(INTRO_REPLAY_EVENT/);
});

test("the featured-articles popup waits for the intro instead of stacking", () => {
  const win = eventWindow();
  withWindow(win, () => {
    let ran = 0;
    whenIntroClosed(() => ran++);
    assert.equal(ran, 1, "runs at once when the intro is closed");

    setIntroOpen(true);
    assert.equal(isIntroOpen(), true);
    const cancelled = whenIntroClosed(() => ran++);
    whenIntroClosed(() => ran++);
    cancelled();
    assert.equal(ran, 1, "waits while the intro is open");

    const closedEvents = [];
    win.addEventListener(INTRO_CLOSED_EVENT, () => closedEvents.push(1));
    setIntroOpen(false);
    assert.equal(ran, 2, "runs once the intro closes, cancelled waits do not");
    assert.equal(closedEvents.length, 1);
    setIntroOpen(false);
    assert.equal(closedEvents.length, 1, "no closed event without a matching open");
  });

  const home = read("app/page.tsx");
  assert.match(home, /whenIntroClosed\(\(\) => \{\s*reopenTimer = setTimeout\(\(\) => setShowFeaturedModal\(true\)/);
});

// --- Content matches the design ----------------------------------------------

test("the three screens use the copy and artwork from the design", () => {
  assert.equal(INTRO_SLIDES.length, 3);
  assert.deepEqual(
    INTRO_SLIDES.map((slide) => slide.kicker),
    ["01 · We Inform", "02 · We Educate", "03 · We Connect"],
  );
  assert.deepEqual(
    INTRO_SLIDES.map((slide) => [...slide.headline, slide.highlight].filter(Boolean).join(" ")),
    ["Web3 media & news.", "Learn the market.", "A community that connects."],
  );
  assert.equal(INTRO_SLIDES[0].description, "Crypto news, market updates, and Web3 coverage, made simple.");
  assert.equal(
    INTRO_SLIDES[1].description,
    "Trading fundamentals, technical analysis, and risk management. Learning first, no profit promises.",
  );
  assert.equal(INTRO_SLIDES[2].description, "Gaming, online hangouts, and IRL meetups. Learn. Trade. Play. Connect.");

  for (const slide of INTRO_SLIDES) {
    assert.ok(fs.existsSync(path.join(process.cwd(), "public", slide.illustration)), slide.illustration);
  }
  for (const asset of [
    "public/images/intro/alpha-intel-logo_white_480w.png",
    "public/images/intro/ui-arrow-left_white.svg",
    "public/images/intro/ui-arrow-right_black.svg",
    "public/images/intro/ui-arrow-start_black.svg",
    "app/components/intro/fonts/Anton-Regular.ttf",
    "app/components/intro/fonts/Montserrat-500.ttf",
    "app/components/intro/fonts/Montserrat-800.ttf",
  ]) {
    assert.ok(fs.existsSync(path.join(process.cwd(), asset)), asset);
  }

  const css = read("app/components/intro/AppIntro.module.css");
  assert.match(css, /--ai-lime: #99f000;/);
  assert.match(css, /--ai-tap: 48px;/);
  assert.match(css, /--ai-radius-screen: 36px;/);
  assert.match(css, /font-size: 42px;/);
});

test("blur survives the CSS build: -webkit-backdrop-filter comes first", () => {
  // In the other order the production minifier keeps only the prefixed line,
  // which Chrome ignores (the desktop popup and the glass panels lost their blur).
  const cssFiles = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".css")) cssFiles.push(full);
    }
  };
  walk(path.join(process.cwd(), "app"));
  assert.ok(cssFiles.length > 0);
  for (const file of cssFiles) {
    const css = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    assert.doesNotMatch(css, /^\s*backdrop-filter:[^\n]*\n\s*-webkit-backdrop-filter:/m, file);
  }
});

// --- Wiring --------------------------------------------------------------------

test("Back is disabled on screen 1, screen 3 swaps Skip for Start, desktop has the tick box", () => {
  const intro = read("app/components/intro/AppIntro.tsx");
  assert.match(intro, /disabled=\{isFirst\}/);
  assert.match(intro, /\{isLast \? null : \(\s*<button[^>]*onClick=\{close\}[^>]*aria-label="Skip intro"/);
  assert.match(intro, /\{isLast \? \(\s*<button[^>]*onClick=\{start\}/);
  assert.match(intro, /rememberIntroClosed\(mode, dontShowAgain\)/);
  assert.match(intro, /\{isPopup \? \(\s*<label className=\{styles\.remember\}>\s*<input\s+type="checkbox"/);
  assert.match(intro, /Don&apos;t show this again/);
  assert.match(intro, /role="dialog"/);
  assert.match(intro, /aria-modal="true"/);
  assert.match(intro, /useReducedMotion\(\)/);
  // A swipe released outside the card must not close the popup.
  assert.match(intro, /pressedBackdropRef\.current && event\.target === event\.currentTarget/);
  // Fonts load only when the intro opens.
  assert.equal((intro.match(/preload: false/g) || []).length, 2);
});

test("the intro is mounted app-wide and Profile can replay it everywhere", () => {
  const layout = read("app/layout.tsx");
  assert.match(layout, /<NativeRuntimeProvider>[\s\S]*<AppIntro \/>[\s\S]*<\/NativeRuntimeProvider>/);

  const profile = read("app/profile/page.tsx");
  assert.match(profile, /<AppIntroSection \/>/);
  assert.match(profile, /onClick=\{requestIntroReplay\}/);
  assert.match(profile, /Show app intro again/);
  assert.doesNotMatch(profile, /surface === "desktop_web"\) return null/);
});
