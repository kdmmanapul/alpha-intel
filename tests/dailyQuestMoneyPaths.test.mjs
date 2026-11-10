import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// This suite mutates data and the point ledger is immutable by design, so it
// must NEVER run against production. It only connects through dedicated env
// vars — the app's own Supabase env is deliberately ignored.
//
//   QUEST_TEST_SUPABASE_URL=http://127.0.0.1:54321 \
//   QUEST_TEST_SERVICE_ROLE_KEY=<local service role key> \
//   npm run test:daily-quest:money
const url = process.env.QUEST_TEST_SUPABASE_URL;
const serviceKey = process.env.QUEST_TEST_SERVICE_ROLE_KEY;
const configured = Boolean(url && serviceKey);

const admin = configured
  ? createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

function manilaDate(daysAgo = 0) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
  }).format(new Date());
  const base = new Date(`${today}T00:00:00Z`);
  const shifted = new Date(base.getTime() - daysAgo * 86_400_000);
  return shifted.toISOString().slice(0, 10);
}

async function createUser(label) {
  const { data, error } = await admin.auth.admin.createUser({
    email: `quest-test-${label}-${randomUUID().slice(0, 8)}@example.test`,
    password: randomUUID(),
    email_confirm: true,
  });
  if (error) throw error;
  return data.user;
}

async function createQuest(overrides) {
  const { data, error } = await admin
    .from("daily_quests")
    .insert({
      title: `Test quest ${randomUUID().slice(0, 8)}`,
      points: 10,
      quest_type: "daily",
      eligibility: "verified_discord",
      proof_mode: "instant",
      proof_type: null,
      proof_label: null,
      status: "published",
      ...overrides,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function insertSubmission(quest, userId, overrides = {}) {
  const occurrenceDate = overrides.occurrence_date ?? manilaDate();
  const { data, error } = await admin
    .from("quest_submissions")
    .insert({
      quest_id: quest.id,
      user_id: userId,
      occurrence_key:
        quest.quest_type === "one_time" ? "one_time" : occurrenceDate,
      status: "pending_review",
      points_awarded: 0,
      submitted_at: new Date().toISOString(),
      ...overrides,
      occurrence_date: occurrenceDate,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function getBalance(userId) {
  const { data } = await admin
    .from("point_accounts")
    .select("balance, lifetime_earned")
    .eq("user_id", userId)
    .maybeSingle();
  return data ?? { balance: 0, lifetime_earned: 0 };
}

async function getTransactions(userId, type) {
  const { data, error } = await admin
    .from("point_transactions")
    .select("*")
    .eq("user_id", userId)
    .eq("transaction_type", type);
  if (error) throw error;
  return data ?? [];
}

test("daily quest money paths", { skip: !configured }, async (t) => {
  const member = await createUser("member");
  const admin1 = await createUser("admin");
  const spender = await createUser("spender");
  const streaker = await createUser("streaker");
  const { error: roleError } = await admin.from("user_roles").insert({
    user_id: admin1.id,
    role: "admin",
  });
  if (roleError) throw roleError;

  const instantQuest = await createQuest({ points: 10 });
  const reviewQuest = await createQuest({
    points: 25,
    proof_mode: "manual_review",
    proof_type: "text",
    proof_label: "Proof",
  });
  const { data: reward, error: rewardError } = await admin
    .from("quest_rewards")
    .insert({
      title: `Test reward ${randomUUID().slice(0, 8)}`,
      point_cost: 30,
      stock_quantity: 1,
      status: "published",
    })
    .select()
    .single();
  if (rewardError) throw rewardError;

  await t.test("instant award credits once and is idempotent", async () => {
    const submission = await insertSubmission(instantQuest, member.id);
    const first = await admin.rpc("award_quest_submission", {
      p_submission_id: submission.id,
      p_reviewer: member.id,
    });
    assert.equal(first.error, null);
    assert.equal(first.data.status, "accepted");
    assert.equal(first.data.points_awarded, 10);
    const second = await admin.rpc("award_quest_submission", {
      p_submission_id: submission.id,
      p_reviewer: member.id,
    });
    assert.equal(second.error, null);
    const account = await getBalance(member.id);
    assert.equal(account.balance, 10);
    assert.equal(account.lifetime_earned, 10);
    const awards = await getTransactions(member.id, "quest_award");
    assert.equal(awards.length, 1);
  });

  await t.test("duplicate occurrence is rejected by the database", async () => {
    await assert.rejects(() => insertSubmission(instantQuest, member.id));
  });

  await t.test("review acceptance awards exactly once", async () => {
    const submission = await insertSubmission(reviewQuest, member.id, {
      proof_text: "done",
    });
    await admin.rpc("award_quest_submission", {
      p_submission_id: submission.id,
      p_reviewer: admin1.id,
    });
    await admin.rpc("award_quest_submission", {
      p_submission_id: submission.id,
      p_reviewer: admin1.id,
    });
    const account = await getBalance(member.id);
    assert.equal(account.balance, 35);
    const awards = await getTransactions(member.id, "quest_award");
    assert.equal(awards.length, 2);
  });

  await t.test("redemption honors request key and stock", async () => {
    const key = randomUUID();
    const first = await admin.rpc("request_reward_redemption", {
      p_reward_id: reward.id,
      p_user_id: member.id,
      p_member_note: "please",
      p_request_key: key,
    });
    assert.equal(first.error, null);
    const replay = await admin.rpc("request_reward_redemption", {
      p_reward_id: reward.id,
      p_user_id: member.id,
      p_member_note: "please",
      p_request_key: key,
    });
    assert.equal(replay.error, null);
    assert.equal(replay.data.id, first.data.id);
    const account = await getBalance(member.id);
    assert.equal(account.balance, 5);
    const { data: rewardRow } = await admin
      .from("quest_rewards")
      .select("stock_quantity")
      .eq("id", reward.id)
      .single();
    assert.equal(rewardRow.stock_quantity, 0);
    const reserves = await getTransactions(member.id, "redemption_reserve");
    assert.equal(reserves.length, 1);
  });

  await t.test("cancel refunds the balance and restores stock", async () => {
    const { data: redemption } = await admin
      .from("reward_redemptions")
      .select("id")
      .eq("user_id", member.id)
      .single();
    const refund = await admin.rpc("refund_reward_redemption", {
      p_redemption_id: redemption.id,
      p_status: "cancelled",
      p_actor: member.id,
      p_note: null,
    });
    assert.equal(refund.error, null);
    const account = await getBalance(member.id);
    assert.equal(account.balance, 35);
    const { data: rewardRow } = await admin
      .from("quest_rewards")
      .select("stock_quantity")
      .eq("id", reward.id)
      .single();
    assert.equal(rewardRow.stock_quantity, 1);
  });

  await t.test("out-of-stock redemption is refused", async () => {
    const retake = await admin.rpc("request_reward_redemption", {
      p_reward_id: reward.id,
      p_user_id: member.id,
      p_member_note: null,
      p_request_key: randomUUID(),
    });
    assert.equal(retake.error, null);
    const adjust = await admin.rpc("adjust_member_points", {
      p_user_id: spender.id,
      p_amount: 100,
      p_reason: "test funding",
      p_actor: admin1.id,
    });
    assert.equal(adjust.error, null);
    const refused = await admin.rpc("request_reward_redemption", {
      p_reward_id: reward.id,
      p_user_id: spender.id,
      p_member_note: null,
      p_request_key: randomUUID(),
    });
    assert.match(refused.error?.message ?? "", /out of stock/i);
  });

  await t.test(
    "streak recomputation handles gapped runs and pays milestones once",
    async () => {
      const historical = [9, 8, 6, 5, 4, 3, 2, 1];
      await Promise.all(
        historical.map(async (daysAgo) => {
          const quest = await createQuest({ points: 5 });
          await insertSubmission(quest, streaker.id, {
            occurrence_date: manilaDate(daysAgo),
            status: "accepted",
            points_awarded: 5,
          });
        }),
      );
      const todayQuest = await createQuest({ points: 5 });
      const submission = await insertSubmission(todayQuest, streaker.id);
      await admin.rpc("award_quest_submission", {
        p_submission_id: submission.id,
        p_reviewer: admin1.id,
      });
      const { data: streak } = await admin
        .from("member_streaks")
        .select("*")
        .eq("user_id", streaker.id)
        .single();
      assert.equal(streak.current_streak, 7);
      assert.equal(streak.longest_streak, 7);
      const bonuses = await getTransactions(streaker.id, "streak_bonus");
      assert.equal(bonuses.length, 1);
      assert.equal(bonuses[0].amount, 50);
      const replay = await admin.rpc("award_quest_submission", {
        p_submission_id: submission.id,
        p_reviewer: admin1.id,
      });
      assert.equal(replay.error, null);
      const bonusesAfter = await getTransactions(streaker.id, "streak_bonus");
      assert.equal(bonusesAfter.length, 1);
    },
  );

  await t.test("leaderboard list and standing agree", async () => {
    for (const period of ["weekly", "monthly", "all"]) {
      const list = await admin.rpc("quest_leaderboard", {
        p_period: period,
        p_limit: 500,
      });
      assert.equal(list.error, null);
      const scores = list.data.map((row) => Number(row.score));
      const sorted = [...scores].sort((a, b) => b - a);
      assert.deepEqual(scores, sorted);
      const position = list.data.findIndex(
        (row) => row.user_id === streaker.id,
      );
      assert.notEqual(position, -1);
      const standing = await admin.rpc("quest_leaderboard_standing", {
        p_period: period,
        p_user_id: streaker.id,
      });
      assert.equal(standing.error, null);
      assert.equal(Number(standing.data[0].rank), position + 1);
      assert.equal(
        Number(standing.data[0].score),
        Number(list.data[position].score),
      );
    }
  });

  await t.test("resubmission after rejection awards exactly once", async () => {
    const quest = await createQuest({
      points: 15,
      proof_mode: "manual_review",
      proof_type: "text",
      proof_label: "Proof",
    });
    const submission = await insertSubmission(quest, member.id, {
      proof_text: "first try",
    });
    const { error: rejectError } = await admin
      .from("quest_submissions")
      .update({ status: "rejected", rejection_reason: "redo" })
      .eq("id", submission.id);
    assert.equal(rejectError, null);
    const { error: resubmitError } = await admin
      .from("quest_submissions")
      .update({
        proof_text: "second try",
        status: "pending_review",
        rejection_reason: null,
      })
      .eq("id", submission.id);
    assert.equal(resubmitError, null);
    const balanceBefore = (await getBalance(member.id)).balance;
    const award = await admin.rpc("award_quest_submission", {
      p_submission_id: submission.id,
      p_reviewer: admin1.id,
    });
    assert.equal(award.error, null);
    assert.equal(award.data.status, "accepted");
    assert.equal(award.data.points_awarded, 15);
    assert.equal((await getBalance(member.id)).balance, balanceBefore + 15);
  });
});

if (!configured) {
  console.log(
    "SKIP dailyQuestMoneyPaths: set QUEST_TEST_SUPABASE_URL and QUEST_TEST_SERVICE_ROLE_KEY (local/staging only — never production).",
  );
}
