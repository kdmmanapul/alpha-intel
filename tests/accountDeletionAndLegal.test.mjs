import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  ACCOUNT_DELETION_CONFIRMATION,
  accountDeletionSchema,
  getAccountDeletionBlocker,
  isAccountDeletionConfirmed,
} from "../lib/validations/account.ts";
import {
  GIVEAWAY_RULES_MIN_LENGTH,
  getGiveawayRulesProblem,
  giveawayFormSchema,
} from "../lib/validations/giveaway.ts";

const root = process.cwd();
const normalize = (text) => text.replace(/\r\n/g, "\n");
const read = (file) => normalize(fs.readFileSync(path.join(root, file), "utf8"));

// ---------- Account deletion ----------

test("account deletion requires the exact typed confirmation", () => {
  assert.equal(ACCOUNT_DELETION_CONFIRMATION, "DELETE");
  assert.equal(accountDeletionSchema.safeParse({ confirm: "DELETE" }).success, true);
  for (const body of [{}, null, { confirm: "delete" }, { confirm: "DELETE " }, { confirm: true }]) {
    assert.equal(accountDeletionSchema.safeParse(body).success, false, JSON.stringify(body));
  }
  assert.equal(isAccountDeletionConfirmed("DELETE"), true);
  assert.equal(isAccountDeletionConfirmed("  DELETE  "), true);
  assert.equal(isAccountDeletionConfirmed("delete"), false);
  assert.equal(isAccountDeletionConfirmed(""), false);
});

test("admins and super admins cannot self-delete; members can", () => {
  assert.match(getAccountDeletionBlocker("admin") ?? "", /remove your admin role/);
  assert.match(getAccountDeletionBlocker("super_admin") ?? "", /remove your admin role/);
  assert.equal(getAccountDeletionBlocker("user"), null);
  assert.equal(getAccountDeletionBlocker(null), null);
  assert.equal(getAccountDeletionBlocker(undefined), null);
});

test("account API authenticates, rate-limits, refuses admins and deletes via the service role", () => {
  const route = read("app/api/account/route.ts");
  assert.match(route, /export async function DELETE/);
  assert.match(route, /if \(!user\)[\s\S]*status: 401/);
  assert.match(route, /consumeAppRateLimit\(admin, user\.id, "account_delete"/);
  assert.match(route, /accountDeletionSchema\.safeParse/);
  assert.match(route, /getAccountDeletionBlocker\(roleRow\?\.role\)/);
  assert.match(route, /admin\.auth\.admin\.deleteUser\(user\.id\)/);
  // Role must be read with the service-role client, never trusted from the client.
  assert.match(route, /await admin\s*\.from\("user_roles"\)/);
});

test("account deletion migration un-blocks every staff reference and keeps fairness records", () => {
  const migration = read("supabase/migrations/20261112090000_account_deletion.sql");
  const setNull = [
    ["articles", "author_id"],
    ["courses", "author_id"],
    ["giveaways", "created_by"],
    ["giveaway_draws", "created_by"],
    ["giveaway_task_submissions", "reviewed_by"],
    ["daily_quests", "created_by"],
    ["quest_submissions", "reviewed_by"],
    ["streak_milestones", "created_by"],
    ["quest_rewards", "created_by"],
    ["reward_redemptions", "processed_by"],
    ["giveaway_winners", "entry_id"],
    ["social_account_bindings", "user_id"],
  ];
  for (const [table, column] of setNull) {
    assert.match(migration, new RegExp(`\\('${table}',\\s*'${column}',`), `${table}.${column}`);
  }
  assert.match(migration, /ON DELETE SET NULL/);
  assert.match(migration, /DROP NOT NULL/);
  assert.match(migration, /DROP CONSTRAINT IF EXISTS/);
  // The ledger and the recovery audit stay immutable: this migration must not
  // redefine or drop their protective triggers.
  const code = migration.replace(/--.*$/gm, "");
  assert.doesNotMatch(code, /CREATE (OR REPLACE )?FUNCTION public\.prevent_point_transaction_mutation/);
  assert.doesNotMatch(code, /DROP TRIGGER/i);
  assert.doesNotMatch(code, /ON DELETE CASCADE/);
});

test("every foreign key to auth.users either cascades or is cleared by a migration", () => {
  const dir = path.join(root, "supabase/migrations");
  const all = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".sql"))
    .sort()
    .map((file) => normalize(fs.readFileSync(path.join(dir, file), "utf8")))
    .join("\n");
  const deletion = read("supabase/migrations/20261112090000_account_deletion.sql");
  const handled = new Set(
    [...deletion.matchAll(/\('([a-z_]+)',\s*'([a-z_]+)',\s*'auth\.users'\)/g)].map((m) => m[1] + "." + m[2]),
  );
  const alreadySetNull = new Set(["point_transactions.user_id", "point_transactions.created_by", "live_events.created_by"]);
  // Inline "col uuid ... REFERENCES auth.users(id)" without an ON DELETE clause.
  const tablePattern = /CREATE TABLE (?:IF NOT EXISTS )?(?:public\.)?([a-z_]+) \(([\s\S]*?)\n\);/gi;
  const offenders = [];
  for (const [, table, body] of all.matchAll(tablePattern)) {
    for (const line of body.split("\n")) {
      const match = /^\s*([a-z_]+)\s+uuid\b.*references auth\.users\(id\)(.*)$/i.exec(line);
      if (!match) continue;
      const [, column, rest] = match;
      if (/on delete (cascade|set null)/i.test(rest)) continue;
      const key = `${table}.${column}`;
      if (!handled.has(key) && !alreadySetNull.has(key)) offenders.push(key);
    }
  }
  assert.deepEqual(offenders, []);
});

test("profile page offers a typed-confirmation delete and the public page explains it", () => {
  const profile = read("app/profile/page.tsx");
  assert.match(profile, /id="delete-account"/);
  assert.match(profile, /fetch\("\/api\/account", \{\s*method: "DELETE"/);
  assert.match(profile, /isAccountDeletionConfirmed\(confirmText\)/);
  assert.match(profile, /forfeited/);
  const page = read("app/account-deletion/page.tsx");
  assert.match(page, /Profile/);
  assert.match(page, /Delete my account/);
  assert.match(page, /team@alphaintelmedia\.com/);
  assert.match(page, /What is kept, and why/);
  assert.match(read("app/account-deletion/AccountDeletionActions.tsx"), /\/profile#delete-account/);
});

// ---------- Legal pages ----------

test("legal pages exist, are dated, link deletion, and carry the draft notice", () => {
  for (const file of ["app/privacy-policy/page.tsx", "app/terms-of-use/page.tsx", "app/account-deletion/page.tsx"]) {
    const source = read(file);
    assert.match(source, /^\/\/ DRAFT PENDING LEGAL REVIEW/, file);
    assert.match(source, /LAST_UPDATED = "2026-11-11"/, file);
    assert.match(source, /export const metadata/, file);
    // No bracketed placeholders such as [COMPANY NAME] in visible text.
    assert.doesNotMatch(source, />[^<]*\[[A-Z][A-Z _]+\][^<]*</, file);
  }
  assert.match(read("app/privacy-policy/page.tsx"), /href="\/account-deletion"/);
  const terms = read("app/terms-of-use/page.tsx");
  assert.match(terms, /at least 18 years old/);
  assert.match(terms, /no cash value/);
  assert.match(terms, /Apple Inc\. and Google LLC are not sponsors/);
  assert.match(terms, /official rules/);
  assert.match(read("app/privacy/page.tsx"), /redirect\("\/privacy-policy"\)/);
  assert.match(read("app/terms/page.tsx"), /redirect\("\/terms-of-use"\)/);
});

// ---------- Giveaway official rules ----------

test("published giveaways need official rules; drafts do not", () => {
  const base = {
    title: "Giveaway",
    description: "Complete giveaway details",
    rules: "",
    eligibility_copy: "",
    claim_instructions: "",
    status: "draft",
    starts_at: "2026-06-12T00:00:00.000Z",
    ends_at: "2026-06-13T00:00:00.000Z",
    prizes: [{ title: "Prize", description: "", quantity: 1, sort_order: 0 }],
    tasks: [{ title: "Visit", instructions: "Open the page", action_url: null, proof_label: null, requires_review: false, sort_order: 0 }],
  };
  const fullRules = "x".repeat(GIVEAWAY_RULES_MIN_LENGTH);
  assert.equal(giveawayFormSchema.safeParse(base).success, true);
  const missing = giveawayFormSchema.safeParse({ ...base, status: "published" });
  assert.equal(missing.success, false);
  assert.deepEqual(missing.error.issues[0].path, ["rules"]);
  assert.match(missing.error.issues[0].message, /Official rules are required/);
  assert.equal(giveawayFormSchema.safeParse({ ...base, status: "published", rules: ` ${"x".repeat(GIVEAWAY_RULES_MIN_LENGTH - 1)} ` }).success, false);
  assert.equal(giveawayFormSchema.safeParse({ ...base, status: "published", rules: fullRules }).success, true);

  assert.equal(getGiveawayRulesProblem(fullRules), null);
  assert.notEqual(getGiveawayRulesProblem(null), null);
  assert.notEqual(getGiveawayRulesProblem("   "), null);
});

test("every admin publish path checks the official rules", () => {
  const item = read("app/api/admin/giveaways/[id]/route.ts");
  // PUT: a live giveaway keeps its status, so the resulting status is checked.
  assert.match(item, /resultingStatus === "published" \? getGiveawayRulesProblem\(body\.rules\)/);
  // PATCH lifecycle (e.g. republishing a cancelled giveaway).
  assert.match(item, /select\("status, rules"\)/);
  assert.match(item, /parsed\.data\.status === "published"[\s\S]*getGiveawayRulesProblem\(current\.rules\)/);
  // POST validates through giveawayFormSchema, which carries the refinement.
  assert.match(read("app/api/admin/giveaways/route.ts"), /giveawayFormSchema\.safeParse/);
});

test("public giveaway pages show official rules and the fixed sponsor notice", () => {
  const rules = read("app/components/giveaways/GiveawayOfficialRules.tsx");
  assert.match(rules, /No purchase necessary\. Void where prohibited\. Sponsored by Alpha Intel\./);
  assert.match(rules, /Apple Inc\. and Google LLC are not sponsors of, and are not involved in, this giveaway in any way\./);
  assert.match(rules, /id="official-rules"/);
  assert.match(read("app/giveaways/[id]/page.tsx"), /<GiveawayOfficialRules rules=\{giveaway\.rules\} \/>/);
  assert.match(read("app/components/giveaways/GiveawayEntryPanel.tsx"), /<GiveawaySponsorNotice/);
  assert.match(read("app/giveaways/page.tsx"), /GIVEAWAY_SPONSOR_DISCLAIMER/);
});
