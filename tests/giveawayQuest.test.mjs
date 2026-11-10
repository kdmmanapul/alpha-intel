import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

import { isGiveawayUuid } from "../lib/server/giveawayData.ts";
import { describeWriteError } from "../lib/server/dbErrors.ts";
import { resolveGiveawaySlug } from "../lib/types/giveaway.ts";
import { LEVERAGE_MAX } from "../lib/types/trade.ts";

// ---------- Slug freeze at publish ----------

test("a draft giveaway's slug follows its title", () => {
  assert.equal(
    resolveGiveawaySlug({ slug: "old-name", status: "draft" }, "New Name!"),
    "new-name",
  );
});

test("an untitleable draft keeps its existing slug", () => {
  assert.equal(
    resolveGiveawaySlug({ slug: "old-name", status: "draft" }, "!!!"),
    "old-name",
  );
});

test("published and later states freeze the slug forever", () => {
  for (const status of ["published", "cancelled", "drawn", "archived"]) {
    assert.equal(
      resolveGiveawaySlug({ slug: "launch-slug", status }, "Renamed Title"),
      "launch-slug",
    );
  }
});

// ---------- Giveaway id/slug resolution ----------

test("slugs without a hyphen resolve as slugs, not ids", () => {
  // The reported bug: "testgiveawaya" was treated as an id and 404'd.
  assert.equal(isGiveawayUuid("testgiveawaya"), false);
  assert.equal(isGiveawayUuid("summer-giveaway"), false);
  assert.equal(isGiveawayUuid("giveaway2026"), false);
});

test("real UUIDs resolve as ids", () => {
  assert.equal(isGiveawayUuid("b3f1c2d4-5e6a-4b7c-8d9e-0f1a2b3c4d5e"), true);
  assert.equal(isGiveawayUuid("B3F1C2D4-5E6A-4B7C-8D9E-0F1A2B3C4D5E"), true);
  // A 36-char slug that is not a UUID must still be treated as a slug
  assert.equal(isGiveawayUuid("not-a-uuid-just-a-very-long-slug-xxxxx"), false);
});

// ---------- Actionable admin write errors ----------

test("missing table becomes a migration hint (503)", () => {
  const result = describeWriteError(
    { code: "42P01", message: 'relation "public.daily_quests" does not exist' },
    "quest",
  );
  assert.equal(result.status, 503);
  assert.match(result.message, /behind on migrations/);
  assert.doesNotMatch(result.message, /relation "public/);
});

test("missing column becomes a migration hint (503)", () => {
  const result = describeWriteError(
    { code: "42703", message: 'column "proof_type" does not exist' },
    "quest",
  );
  assert.equal(result.status, 503);
  assert.match(result.message, /migrations/);
});

test("duplicate key is a clean 409", () => {
  const result = describeWriteError(
    { code: "23505", message: "duplicate key value violates unique constraint" },
    "giveaway",
  );
  assert.equal(result.status, 409);
  assert.match(result.message, /already exists/);
});

test("unknown errors stay a generic 500 without leaking SQL", () => {
  const result = describeWriteError({ code: "XX000", message: "internal boom" }, "quest");
  assert.equal(result.status, 500);
  assert.doesNotMatch(result.message, /boom/);
});

// ---------- Schema sync script ----------

test("schema-sync.sql leverage ceiling matches LEVERAGE_MAX", async () => {
  const sql = await readFile(new URL("../supabase/schema-sync.sql", import.meta.url), "utf8");
  assert.match(
    sql,
    new RegExp(`leverage >= 1 AND leverage <= ${LEVERAGE_MAX}`),
    "schema-sync.sql must use the same leverage ceiling as LEVERAGE_MAX",
  );
});

test("schema-sync.sql stays idempotent (re-runnable)", async () => {
  const sql = await readFile(new URL("../supabase/schema-sync.sql", import.meta.url), "utf8");
  // Tables/indexes guarded, policies + triggers dropped before create
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.basic_trades/);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.live_events/);
  assert.match(sql, /DROP POLICY IF EXISTS[\s\S]*CREATE POLICY/);
  assert.match(sql, /DROP TRIGGER IF EXISTS[\s\S]*CREATE TRIGGER/);
  // A raw CREATE POLICY/TRIGGER without a preceding DROP would break re-runs.
  // Every CREATE POLICY must be paired with a DROP POLICY IF EXISTS.
  const createPolicies = (sql.match(/CREATE POLICY/g) ?? []).length;
  const dropPolicies = (sql.match(/DROP POLICY IF EXISTS/g) ?? []).length;
  assert.equal(createPolicies, dropPolicies, "each CREATE POLICY needs a DROP POLICY IF EXISTS");
});
