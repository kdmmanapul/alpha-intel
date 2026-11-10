import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

import { VERIFIED_DISCORD_ROLE_ID } from "../lib/server/giveawayAuth.ts";

// Giveaway Draw and Entry paths. Mutates data, so it must NEVER run against
// production — same dedicated env gate as the quest money-path suite:
//
//   QUEST_TEST_SUPABASE_URL=http://127.0.0.1:54321 \
//   QUEST_TEST_SERVICE_ROLE_KEY=<local service role key> \
//   npm run test:giveaway:draws
//
// draw_giveaway derives its actor from auth.uid(), so the suite signs in as a
// real admin user and calls the RPC with that user's JWT — production
// semantics, no service-role backdoor into the draw itself.
const url = process.env.QUEST_TEST_SUPABASE_URL;
const serviceKey = process.env.QUEST_TEST_SERVICE_ROLE_KEY;
const configured = Boolean(url && serviceKey);

const svc = configured
  ? createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

async function createUser(label, options = {}) {
  const password = randomUUID();
  const { data, error } = await svc.auth.admin.createUser({
    email: `giveaway-test-${label}-${randomUUID().slice(0, 8)}@example.test`,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  const { error: roleError } = await svc.from("user_roles").insert({
    user_id: data.user.id,
    role: options.role ?? "user",
    discord_roles: options.verified === false ? [] : [VERIFIED_DISCORD_ROLE_ID],
  });
  if (roleError) throw roleError;
  return { user: data.user, password };
}

async function signedInClient(email, password) {
  const { data, error } = await svc.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${data.session.access_token}` } },
  });
}

async function createGiveaway(creatorId, overrides = {}) {
  const { data, error } = await svc
    .from("giveaways")
    .insert({
      title: `Test giveaway ${randomUUID().slice(0, 8)}`,
      slug: `test-${randomUUID().slice(0, 13)}`,
      description: "test",
      status: "published",
      starts_at: new Date(Date.now() - 7 * 86_400_000).toISOString(),
      ends_at: new Date(Date.now() - 86_400_000).toISOString(),
      created_by: creatorId,
      ...overrides,
    })
    .select()
    .single();
  if (error) throw error;
  const { data: prize, error: prizeError } = await svc
    .from("giveaway_prizes")
    .insert({ giveaway_id: data.id, title: "Prize", quantity: 1, sort_order: 0 })
    .select()
    .single();
  if (prizeError) throw prizeError;
  return { giveaway: data, prize };
}

async function insertEntry(giveawayId, userId, status = "eligible") {
  const { data, error } = await svc
    .from("giveaway_entries")
    .insert({
      giveaway_id: giveawayId,
      user_id: userId,
      status,
      display_name_snapshot: `Member ${userId.slice(0, 8)}`,
      discord_name_snapshot: `discord-${userId.slice(0, 8)}`,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function winnersOf(giveawayId) {
  const { data, error } = await svc
    .from("giveaway_winners")
    .select("*")
    .eq("giveaway_id", giveawayId)
    .order("selected_at");
  if (error) throw error;
  return data ?? [];
}

test("giveaway draw and entry paths", { skip: !configured }, async (t) => {
  const adminAccount = await createUser("admin", { role: "admin" });
  const adminClient = await signedInClient(
    adminAccount.user.email,
    adminAccount.password,
  );
  const entrantA = await createUser("entrant-a");
  const entrantB = await createUser("entrant-b");

  await t.test("draw refuses while the giveaway has not ended", async () => {
    const { giveaway } = await createGiveaway(adminAccount.user.id, {
      ends_at: new Date(Date.now() + 86_400_000).toISOString(),
    });
    await insertEntry(giveaway.id, entrantA.user.id);
    const result = await adminClient.rpc("draw_giveaway", {
      target_giveaway_id: giveaway.id,
    });
    assert.match(result.error?.message ?? "", /has not ended/i);
  });

  await t.test("draw refuses while reviews are pending", async () => {
    const { giveaway } = await createGiveaway(adminAccount.user.id);
    await insertEntry(giveaway.id, entrantA.user.id, "pending_review");
    const result = await adminClient.rpc("draw_giveaway", {
      target_giveaway_id: giveaway.id,
    });
    assert.match(result.error?.message ?? "", /pending reviews/i);
  });

  await t.test(
    "initial draw fills prize slots exactly once and re-draw is refused",
    async () => {
      const { giveaway } = await createGiveaway(adminAccount.user.id);
      await insertEntry(giveaway.id, entrantA.user.id);
      await insertEntry(giveaway.id, entrantB.user.id);
      const draw = await adminClient.rpc("draw_giveaway", {
        target_giveaway_id: giveaway.id,
      });
      assert.equal(draw.error, null);
      const winners = await winnersOf(giveaway.id);
      assert.equal(winners.length, 1);
      const { data: after } = await svc
        .from("giveaways")
        .select("status")
        .eq("id", giveaway.id)
        .single();
      assert.equal(after.status, "drawn");
      const again = await adminClient.rpc("draw_giveaway", {
        target_giveaway_id: giveaway.id,
      });
      assert.match(again.error?.message ?? "", /already completed/i);
    },
  );

  await t.test(
    "replacement draw selects the remaining entrant and marks the old winner replaced",
    async () => {
      const { giveaway } = await createGiveaway(adminAccount.user.id);
      await insertEntry(giveaway.id, entrantA.user.id);
      await insertEntry(giveaway.id, entrantB.user.id);
      await adminClient.rpc("draw_giveaway", {
        target_giveaway_id: giveaway.id,
      });
      const [initialWinner] = await winnersOf(giveaway.id);
      await svc
        .from("giveaway_winners")
        .update({ status: "disqualified" })
        .eq("id", initialWinner.id);
      const redraw = await adminClient.rpc("draw_giveaway", {
        target_giveaway_id: giveaway.id,
        replacement_winner_id: initialWinner.id,
      });
      assert.equal(redraw.error, null);
      const winners = await winnersOf(giveaway.id);
      assert.equal(winners.length, 2);
      const replaced = winners.find((winner) => winner.id === initialWinner.id);
      assert.equal(replaced.status, "replaced");
    },
  );

  await t.test(
    "replacement draw with no eligible entrant fails explicitly and records nothing",
    async () => {
      const { giveaway } = await createGiveaway(adminAccount.user.id);
      await insertEntry(giveaway.id, entrantA.user.id);
      await adminClient.rpc("draw_giveaway", {
        target_giveaway_id: giveaway.id,
      });
      const [onlyWinner] = await winnersOf(giveaway.id);
      await svc
        .from("giveaway_winners")
        .update({ status: "disqualified" })
        .eq("id", onlyWinner.id);
      const { count: drawsBefore } = await svc
        .from("giveaway_draws")
        .select("id", { count: "exact", head: true })
        .eq("giveaway_id", giveaway.id);
      const redraw = await adminClient.rpc("draw_giveaway", {
        target_giveaway_id: giveaway.id,
        replacement_winner_id: onlyWinner.id,
      });
      assert.match(
        redraw.error?.message ?? "",
        /no eligible entries remain/i,
      );
      const { count: drawsAfter } = await svc
        .from("giveaway_draws")
        .select("id", { count: "exact", head: true })
        .eq("giveaway_id", giveaway.id);
      assert.equal(drawsAfter, drawsBefore);
      const winners = await winnersOf(giveaway.id);
      assert.equal(winners.length, 1);
      assert.equal(winners[0].status, "disqualified");
    },
  );

  await t.test("entry status syncs through review approve and reject", async () => {
    const { giveaway } = await createGiveaway(adminAccount.user.id, {
      ends_at: new Date(Date.now() + 86_400_000).toISOString(),
    });
    const { data: task, error: taskError } = await svc
      .from("giveaway_tasks")
      .insert({
        giveaway_id: giveaway.id,
        title: "Share proof",
        proof_label: "URL",
        requires_review: true,
        sort_order: 0,
      })
      .select()
      .single();
    if (taskError) throw taskError;
    const entry = await insertEntry(
      giveaway.id,
      entrantA.user.id,
      "pending_review",
    );
    const { data: submission, error: submissionError } = await svc
      .from("giveaway_task_submissions")
      .insert({
        entry_id: entry.id,
        task_id: task.id,
        proof_text: "https://example.test/proof",
        status: "pending",
      })
      .select()
      .single();
    if (submissionError) throw submissionError;
    await svc
      .from("giveaway_task_submissions")
      .update({ status: "accepted" })
      .eq("id", submission.id);
    const { data: afterAccept } = await svc
      .from("giveaway_entries")
      .select("status")
      .eq("id", entry.id)
      .single();
    assert.equal(afterAccept.status, "eligible");
    await svc
      .from("giveaway_task_submissions")
      .update({ status: "rejected", rejection_reason: "Broken link" })
      .eq("id", submission.id);
    const { data: afterReject } = await svc
      .from("giveaway_entries")
      .select("status, rejection_reason")
      .eq("id", entry.id)
      .single();
    assert.equal(afterReject.status, "rejected");
    assert.equal(afterReject.rejection_reason, "Broken link");
  });

  await t.test("duplicate entries are rejected", async () => {
    const { giveaway } = await createGiveaway(adminAccount.user.id);
    await insertEntry(giveaway.id, entrantA.user.id);
    await assert.rejects(() => insertEntry(giveaway.id, entrantA.user.id));
  });
});

if (!configured) {
  console.log(
    "SKIP giveawayDrawPaths: set QUEST_TEST_SUPABASE_URL and QUEST_TEST_SERVICE_ROLE_KEY (local/staging only — never production).",
  );
}
