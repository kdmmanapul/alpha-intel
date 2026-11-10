import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  OAUTH_SCOPES,
  isAppleSignInEnabled,
  shouldPromptProfileCompletion,
} from "../lib/auth/providers.ts";
import {
  SOCIAL_QUEST_MAX_POINTS,
  engagementActionLabel,
  socialQuestPointCapError,
} from "../lib/constants/socialEngagement.ts";
import { questFormSchema } from "../lib/validations/dailyQuest.ts";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

// ---------- Sign in with Apple ----------

test("Apple requests name and email; Discord keeps its guild scope", () => {
  assert.equal(OAUTH_SCOPES.apple, "name email");
  assert.match(OAUTH_SCOPES.discord, /guilds\.members\.read/);
});

test("the Apple button is hidden unless explicitly enabled", () => {
  assert.equal(isAppleSignInEnabled(undefined), false);
  assert.equal(isAppleSignInEnabled(""), false);
  assert.equal(isAppleSignInEnabled("1"), false);
  assert.equal(isAppleSignInEnabled("true"), true);
});

test("both auth modals offer Apple behind the flag, through the shared helper", () => {
  for (const file of [
    "app/components/modal/LoginModal.tsx",
    "app/components/modal/RegisterModal.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /isAppleSignInEnabled\(\)/, file);
    assert.match(source, /<AppleSignInButton/, file);
    assert.match(source, /handleOAuthLogin\("apple"\)/, file);
  }
  assert.match(read("app/components/button/AppleSignInButton.tsx"), /Continue with Apple/);
  assert.match(read("env.example"), /^NEXT_PUBLIC_ENABLE_APPLE_SIGNIN=\s*$/m);
});

const now = Date.parse("2026-11-11T00:00:10Z");
const fresh = (provider, metadata = {}) => ({
  app_metadata: { provider },
  user_metadata: metadata,
  created_at: "2026-11-11T00:00:05Z",
});

test("brand-new Discord and Apple sign-ups are offered profile completion", () => {
  assert.equal(shouldPromptProfileCompletion(fresh("discord"), { now }), true);
  assert.equal(shouldPromptProfileCompletion(fresh("apple"), { now }), true);
});

test("profile completion is not offered to email, returning, recovering or finished members", () => {
  assert.equal(shouldPromptProfileCompletion(fresh("email"), { now }), false);
  assert.equal(shouldPromptProfileCompletion(fresh("apple"), { now: now + 60_000 }), false);
  assert.equal(shouldPromptProfileCompletion(fresh("apple"), { now, isRecovery: true }), false);
  assert.equal(
    shouldPromptProfileCompletion(fresh("apple", { profile_completed: true }), { now }),
    false,
  );
  assert.equal(
    shouldPromptProfileCompletion(fresh("discord", { profile_skipped: true }), { now }),
    false,
  );
});

test("Discord role sync stays gated on a verified Discord identity", () => {
  const callback = read("app/auth/callback/route.ts");
  assert.match(callback, /getVerifiedDiscordUserId\(data\.session\.user\)/);
  assert.match(callback, /if \(discordUserId && !isRecovery\)/);
});

// ---------- Social quest point cap ----------

const baseQuest = {
  title: "Join the conversation",
  description: "",
  instructions: "",
  action_url: null,
  points: SOCIAL_QUEST_MAX_POINTS,
  quest_type: "engagement",
  eligibility: "verified_discord",
  proof_mode: "social_verified",
  status: "published",
  sort_order: 0,
  social_platform: "instagram",
  target_post_id: "media-1",
  target_post_url: "https://www.instagram.com/p/abc/",
  engagement_kind: "comment",
};

test("social quests may award up to the cap", () => {
  assert.equal(questFormSchema.safeParse(baseQuest).success, true);
});

test("social-verified and engagement quests above the cap are rejected with a clear message", () => {
  const overSocial = questFormSchema.safeParse({ ...baseQuest, points: SOCIAL_QUEST_MAX_POINTS + 1 });
  assert.equal(overSocial.success, false);
  assert.match(overSocial.error.issues[0].message, /at most 10 points/);

  const overEngagement = questFormSchema.safeParse({
    ...baseQuest,
    proof_mode: "manual_review",
    proof_type: "url",
    proof_label: "Link to your comment",
    points: 50,
  });
  assert.equal(overEngagement.success, false);
});

test("ordinary quests are not capped, and archiving a legacy social quest is allowed", () => {
  assert.equal(
    socialQuestPointCapError({ proof_mode: "instant", quest_type: "daily", points: 25 }),
    null,
  );
  assert.equal(
    socialQuestPointCapError({ ...baseQuest, points: 100, status: "archived" }),
    null,
  );
  assert.notEqual(
    socialQuestPointCapError({ ...baseQuest, points: 100, status: "draft" }),
    null,
  );
});

test("admin create and update routes enforce the cap server-side", () => {
  for (const file of [
    "app/api/admin/daily-quests/route.ts",
    "app/api/admin/daily-quests/[id]/route.ts",
  ]) {
    assert.match(read(file), /socialQuestPointCapError\(/, file);
  }
});

test("member-facing social copy invites engagement, never share-to-earn", () => {
  const labels = [
    engagementActionLabel("comment", "instagram"),
    engagementActionLabel("tagged_repost", "instagram"),
    engagementActionLabel("comment", "facebook"),
    engagementActionLabel(null, null),
  ];
  assert.equal(labels[0], "Join the conversation on Instagram");
  for (const label of labels) {
    assert.doesNotMatch(label, /share|repost|earn|tag (a |your )?friends?/i);
  }
  assert.doesNotMatch(read("app/components/quests/QuestCard.tsx"), /Repost it and tag us/);
});
