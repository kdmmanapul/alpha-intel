import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  INTRO_REPLAY_EVENT,
  INTRO_SEEN_KEY,
  hasSeenIntro,
  markIntroSeen,
  requestIntroReplay,
  shouldShowIntro,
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

// --- When the intro shows ----------------------------------------------------

test("the intro is for phones only: mobile browser and the native apps", () => {
  assert.equal(shouldShowIntro("mobile_web", "/"), true);
  assert.equal(shouldShowIntro("native_android", "/"), true);
  assert.equal(shouldShowIntro("native_ios", "/"), true);
  assert.equal(shouldShowIntro("desktop_web", "/"), false);
});

test("the intro never covers sign-in, legal or offline pages", () => {
  for (const blocked of [
    "/auth",
    "/auth/login",
    "/auth/callback",
    "/auth/reset-password",
    "/account-deletion",
    "/privacy-policy",
    "/terms-of-use",
    "/offline",
  ]) {
    assert.equal(shouldShowIntro("native_android", blocked), false, blocked);
  }
  for (const allowed of ["/", "/trades", "/daily-quests", "/profile", "/authors", "/offline-events"]) {
    assert.equal(shouldShowIntro("mobile_web", allowed), true, allowed);
  }
  assert.equal(shouldShowIntro("mobile_web", null), true);
});

// --- Seen flag ---------------------------------------------------------------

test("the seen flag round-trips through localStorage", () => {
  const localStorage = memoryStorage();
  withWindow({ localStorage }, () => {
    assert.equal(hasSeenIntro(), false);
    markIntroSeen();
    assert.equal(localStorage.data.get(INTRO_SEEN_KEY), "1");
    assert.equal(hasSeenIntro(), true);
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
  };
  withWindow({ localStorage: throwing }, () => {
    assert.equal(hasSeenIntro(), false);
    assert.doesNotThrow(() => markIntroSeen());
  });

  const blockedGetter = {};
  Object.defineProperty(blockedGetter, "localStorage", {
    get() {
      throw new Error("SecurityError");
    },
  });
  withWindow(blockedGetter, () => {
    assert.equal(hasSeenIntro(), false);
    assert.doesNotThrow(() => markIntroSeen());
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
  assert.match(css, /font-size: 42px;/);
});

// --- Wiring --------------------------------------------------------------------

test("Back is disabled on screen 1 and screen 3 swaps Skip for Start", () => {
  const intro = read("app/components/intro/AppIntro.tsx");
  assert.match(intro, /disabled=\{isFirst\}/);
  assert.match(intro, /\{isLast \? null : \(\s*<button[^>]*onClick=\{close\}[^>]*aria-label="Skip intro"/);
  assert.match(intro, /\{isLast \? \(\s*<button[^>]*onClick=\{start\}/);
  assert.match(intro, /markIntroSeen\(\);/);
  assert.match(intro, /role="dialog"/);
  assert.match(intro, /aria-modal="true"/);
  assert.match(intro, /useReducedMotion\(\)/);
  assert.match(intro, /surface !== "desktop_web"/);
  // Fonts load only when the intro opens.
  assert.equal((intro.match(/preload: false/g) || []).length, 2);
});

test("the intro is mounted app-wide and Profile can replay it on phones", () => {
  const layout = read("app/layout.tsx");
  assert.match(layout, /<NativeRuntimeProvider>[\s\S]*<AppIntro \/>[\s\S]*<\/NativeRuntimeProvider>/);

  const profile = read("app/profile/page.tsx");
  assert.match(profile, /<AppIntroSection \/>/);
  assert.match(profile, /onClick=\{requestIntroReplay\}/);
  assert.match(profile, /Show app intro again/);
  assert.match(profile, /surface === "desktop_web"\) return null/);
});
