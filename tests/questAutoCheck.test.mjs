import assert from "node:assert/strict";
import test from "node:test";

import { evaluateAutoCheck, hasAutoCheckRule } from "../lib/server/questAutoCheck.ts";
import { remainingCompletions, isQuestFull } from "../lib/server/questLimits.ts";
import { questFormSchema } from "../lib/validations/dailyQuest.ts";

// ---------- Host allowlist ----------

test("accepts a link from an allowed host", () => {
  const r = evaluateAutoCheck({ hosts: ["x.com", "twitter.com"] }, "https://x.com/user/status/123", "url");
  assert.equal(r.passed, true);
});

test("accepts subdomains of an allowed host and ignores www.", () => {
  assert.equal(evaluateAutoCheck({ hosts: ["x.com"] }, "https://www.x.com/a", "url").passed, true);
  assert.equal(evaluateAutoCheck({ hosts: ["facebook.com"] }, "https://m.facebook.com/p/1", "url").passed, true);
});

test("rejects a link from a disallowed host", () => {
  const r = evaluateAutoCheck({ hosts: ["x.com"] }, "https://evil.com/x.com", "url");
  assert.equal(r.passed, false);
  assert.match(r.reason, /must be from/i);
});

test("rejects a non-URL when a host rule is set", () => {
  assert.equal(evaluateAutoCheck({ hosts: ["x.com"] }, "just some text", "url").passed, false);
  assert.equal(evaluateAutoCheck({ hosts: ["x.com"] }, "ftp://x.com/a", "url").passed, false);
});

// ---------- Required substring ----------

test("requires a case-insensitive substring", () => {
  assert.equal(evaluateAutoCheck({ contains: "#AlphaIntel" }, "Loved it #alphaintel !!", "text").passed, true);
  const r = evaluateAutoCheck({ contains: "#AlphaIntel" }, "no tag here", "text");
  assert.equal(r.passed, false);
  assert.match(r.reason, /must include/i);
});

// ---------- Exact answer ----------

test("matches an accepted answer, case- and space-insensitively", () => {
  assert.equal(evaluateAutoCheck({ answers: ["ALPHA2026"] }, "alpha2026", "text").passed, true);
  assert.equal(evaluateAutoCheck({ answers: ["alpha 2026"] }, "  Alpha   2026 ", "text").passed, true);
  assert.equal(evaluateAutoCheck({ answers: ["ALPHA2026"] }, "wrong", "text").passed, false);
});

// ---------- Combined rules + edge cases ----------

test("all configured rules must pass together", () => {
  const config = { hosts: ["x.com"], contains: "/status/" };
  assert.equal(evaluateAutoCheck(config, "https://x.com/u/status/9", "url").passed, true);
  // Right host but missing the required substring
  assert.equal(evaluateAutoCheck(config, "https://x.com/u", "url").passed, false);
});

test("empty proof always fails", () => {
  assert.equal(evaluateAutoCheck({ answers: ["x"] }, "   ", "text").passed, false);
  assert.equal(evaluateAutoCheck({ answers: ["x"] }, null, "text").passed, false);
});

test("no configured rules passes (guarded at authoring time instead)", () => {
  assert.equal(evaluateAutoCheck({}, "anything", "text").passed, true);
  assert.equal(hasAutoCheckRule({}), false);
  assert.equal(hasAutoCheckRule({ hosts: ["x.com"] }), true);
  assert.equal(hasAutoCheckRule({ contains: "hi" }), true);
  assert.equal(hasAutoCheckRule({ answers: ["a"] }), true);
});

// ---------- Quest form validation for auto_check ----------

const baseAutoQuest = {
  title: "Retweet the launch post",
  description: "",
  instructions: "",
  action_url: "https://x.com/alphaintel/status/1",
  points: 15,
  quest_type: "daily",
  eligibility: "verified_discord",
  proof_mode: "auto_check",
  proof_type: "url",
  proof_label: "Your retweet link",
  status: "published",
  starts_at: null,
  ends_at: null,
  sort_order: 0,
};

test("auto_check quest with a rule validates", () => {
  const r = questFormSchema.safeParse({
    ...baseAutoQuest,
    auto_check_config: { hosts: ["x.com", "twitter.com"] },
  });
  assert.equal(r.success, true);
});

test("auto_check quest with no rule is rejected", () => {
  const r = questFormSchema.safeParse({
    ...baseAutoQuest,
    auto_check_config: { hosts: [], contains: "", answers: [] },
  });
  assert.equal(r.success, false);
  assert.match(r.error.issues[0].message, /at least one rule/i);
});

test("auto_check quest still requires a proof type and label", () => {
  const r = questFormSchema.safeParse({
    ...baseAutoQuest,
    proof_label: "",
    auto_check_config: { answers: ["CODE"] },
  });
  assert.equal(r.success, false);
});

// ---------- Limited-supply quests ----------

test("uncapped quests have null remaining and are never full", () => {
  assert.equal(remainingCompletions(null, 999), null);
  assert.equal(remainingCompletions(undefined, 5), null);
  assert.equal(isQuestFull(null, 999), false);
});

test("capped quests count down and clamp at zero", () => {
  assert.equal(remainingCompletions(50, 0), 50);
  assert.equal(remainingCompletions(50, 30), 20);
  assert.equal(remainingCompletions(50, 50), 0);
  assert.equal(remainingCompletions(50, 60), 0); // never negative
  assert.equal(isQuestFull(50, 49), false);
  assert.equal(isQuestFull(50, 50), true);
  assert.equal(isQuestFull(50, 51), true);
});

test("quest form accepts category, icon, and a completion cap", () => {
  const r = questFormSchema.safeParse({
    ...baseAutoQuest,
    auto_check_config: { hosts: ["x.com"] },
    category: "Social",
    icon: "🔥",
    max_completions: 50,
  });
  assert.equal(r.success, true);
  assert.equal(r.data.max_completions, 50);
});

test("completion cap must be a positive integer", () => {
  const bad = questFormSchema.safeParse({
    ...baseAutoQuest,
    auto_check_config: { hosts: ["x.com"] },
    max_completions: 0,
  });
  assert.equal(bad.success, false);
});
