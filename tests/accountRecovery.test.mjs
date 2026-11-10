import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("account recovery is restricted to super admins and unconfirmed users", () => {
  const route = read("app/api/admin/account-recovery/route.ts");
  assert.match(route, /isSuperAdmin\(role\)/);
  assert.match(route, /target\.email_confirmed_at/);
  assert.match(route, /Confirmed accounts require the separate identity-review process/);
});

test("account recovery preserves the user id and sends a reset link", () => {
  const route = read("app/api/admin/account-recovery/route.ts");
  assert.match(route, /updateUserById\(target\.id/);
  assert.match(route, /email_confirm: true/);
  assert.match(route, /resetPasswordForEmail/);
  assert.doesNotMatch(route, /deleteUser/);
});

test("account recovery writes immutable requested and outcome events", () => {
  const route = read("app/api/admin/account-recovery/route.ts");
  const migration = read("supabase/migrations/20260613120000_create_account_recovery_audit.sql");
  assert.match(route, /event_type: "requested"/);
  assert.match(route, /event_type: "succeeded"/);
  assert.match(route, /event_type: "failed"/);
  assert.match(migration, /BEFORE UPDATE OR DELETE/);
  assert.match(migration, /role = 'super_admin'/);
  assert.match(migration, /REVOKE ALL.*anon, authenticated/s);
});

test("guest Daily Quest actions open authentication without hiding tabs", () => {
  const quests = read("app/daily-quests/page.tsx");
  // openLogin reaches the quest cards either directly or via the shared card
  // props object; what matters is that a guest action opens authentication.
  assert.match(quests, /onSignIn(=\{|:\s*)openLogin/);
  assert.match(quests, /next=\{`\/daily-quests\?tab=\$\{tab\}`\}/);
  // Tabs are declared at module scope, so they cannot be gated behind a session.
  assert.match(quests, /^const TABS:/m);
});

test("production authentication origins are validated before builds", () => {
  const packageJson = JSON.parse(read("package.json"));
  const validator = read("scripts/validate-auth-config.mjs");
  assert.equal(packageJson.scripts.prebuild, "node scripts/validate-auth-config.mjs");
  assert.match(validator, /https:\/\/alpha-intel-1\.onrender\.com/);
  assert.match(validator, /NEXT_PUBLIC_NATIVE_CALLBACK_ORIGIN/);
  assert.match(validator, /NATIVE_APP_LINK_HOST/);
});
