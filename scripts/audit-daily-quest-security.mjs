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

async function assertRpcIsPrivate(name, parameters, domainErrors) {
  const { data, error } = await client.rpc(name, parameters);
  if (!error || data) throw new Error(`${name} is callable by the anon role`);
  if (domainErrors.some((message) => error.message.includes(message))) {
    throw new Error(`${name} reached protected business logic as anon`);
  }
  console.log(`PASS ${name}: anonymous execution is blocked`);
}

await assertRpcIsPrivate(
  "request_reward_redemption",
  {
    p_reward_id: randomId,
    p_user_id: randomId,
    p_member_note: null,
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
