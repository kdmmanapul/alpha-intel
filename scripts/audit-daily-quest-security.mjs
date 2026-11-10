import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anonKey) throw new Error("Supabase public environment is missing");

const client = createClient(url, anonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const randomId = "00000000-0000-4000-8000-000000000001";

// PostgREST surfaces a Postgres 42501 (insufficient_privilege) when the anon
// role lacks EXECUTE. Anything else — including PGRST202 "function not found",
// which is what a signature drift produces — must fail the audit rather than
// pass it vacuously.
async function assertRpcIsPrivate(name, parameters, domainErrors) {
  const { data, error } = await client.rpc(name, parameters);
  if (!error || data) throw new Error(`${name} is callable by the anon role`);
  if (domainErrors.some((message) => error.message.includes(message))) {
    throw new Error(`${name} reached protected business logic as anon`);
  }
  const permissionDenied =
    error.code === "42501" ||
    /permission denied for function/i.test(error.message);
  if (!permissionDenied) {
    throw new Error(
      `${name} failed for an unexpected reason (code ${error.code}): ${error.message}. ` +
        "The audit could not verify the REVOKE posture — check that the call " +
        "matches the function's current signature.",
    );
  }
  console.log(`PASS ${name}: anonymous execution is blocked`);
}

await assertRpcIsPrivate(
  "request_reward_redemption",
  {
    p_reward_id: randomId,
    p_user_id: randomId,
    p_member_note: null,
    p_request_key: randomId,
  },
  ["Reward is unavailable", "Insufficient points", "out of stock"],
);

await assertRpcIsPrivate(
  "refund_reward_redemption",
  {
    p_redemption_id: randomId,
    p_status: "cancelled",
    p_actor: randomId,
    p_note: null,
  },
  ["Redemption not found", "can no longer be refunded"],
);

// Points and raffle tickets are minted only by the server (service role).
// Revoking from PUBLIC alone left these executable by anon/authenticated
// through Supabase's default grants (fixed in 20261111090000).
await assertRpcIsPrivate(
  "award_quest_submission",
  { p_submission_id: randomId, p_reviewer: randomId },
  ["Submission not found", "Quest not found", "Quest is fully claimed"],
);

await assertRpcIsPrivate(
  "mint_bonus_action_ticket",
  { p_bonus_action_id: randomId, p_user_id: randomId },
  ["not found", "not open", "no eligible entry"],
);

await assertRpcIsPrivate(
  "adjust_member_points",
  { p_user_id: randomId, p_amount: 1, p_reason: "audit", p_actor: randomId },
  ["Admin access required", "Insufficient points"],
);
