import assert from "node:assert/strict";
import test from "node:test";

import {
  questFormSchema,
  redemptionRequestSchema,
  rewardSchema,
} from "../lib/validations/dailyQuest.ts";

const baseQuest = {
  title: "Share the Alpha Intel post",
  description: "",
  instructions: "",
  action_url: "https://www.facebook.com/",
  points: 10,
  quest_type: "daily",
  eligibility: "verified_discord",
  proof_mode: "manual_review",
  proof_type: "url",
  proof_label: "Public post URL",
  status: "published",
  starts_at: null,
  ends_at: null,
  sort_order: 0,
};

test("accepts normal HTTP and HTTPS task URLs", () => {
  assert.equal(questFormSchema.safeParse(baseQuest).success, true);
  assert.equal(
    questFormSchema.safeParse({
      ...baseQuest,
      action_url: "http://example.com/task",
    }).success,
    true,
  );
});

test("rejects non-web URL protocols", () => {
  for (const action_url of [
    "javascript:alert(1)",
    "ftp://example.com/file",
    "data:text/html,test",
  ]) {
    assert.equal(
      questFormSchema.safeParse({ ...baseQuest, action_url }).success,
      false,
    );
  }
});

test("requires a valid one-time quest window", () => {
  assert.equal(
    questFormSchema.safeParse({
      ...baseQuest,
      quest_type: "one_time",
      starts_at: "2026-06-11T12:00:00.000Z",
      ends_at: "2026-06-11T11:00:00.000Z",
    }).success,
    false,
  );
});

test("requires an idempotency key for reward redemption", () => {
  assert.equal(
    redemptionRequestSchema.safeParse({
      member_note: null,
      request_key: "5ab4fdf3-1839-4c0f-bb1f-3c02e32408bc",
    }).success,
    true,
  );
  assert.equal(
    redemptionRequestSchema.safeParse({ member_note: null }).success,
    false,
  );
});

test("reward images only accept HTTP and HTTPS URLs", () => {
  const reward = {
    title: "Community badge",
    description: "",
    image_url: "javascript:alert(1)",
    point_cost: 100,
    stock_quantity: null,
    fulfillment_instructions: "",
    status: "published",
    sort_order: 0,
  };
  assert.equal(rewardSchema.safeParse(reward).success, false);
  assert.equal(
    rewardSchema.safeParse({
      ...reward,
      image_url: "https://example.com/reward.png",
    }).success,
    true,
  );
});
