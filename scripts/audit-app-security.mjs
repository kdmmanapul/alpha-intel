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

async function assertColumnIsPrivate(table, column) {
  const { error } = await client.from(table).select(column).limit(1);
  if (!error) throw new Error(`${table}.${column} is readable by the anonymous role`);
  if (error.code === "42P01" || error.code === "42703") {
    throw new Error(`${table}.${column} could not be audited: ${error.message}`);
  }
  console.log(`PASS ${table}.${column}: anonymous read is blocked`);
}

await assertColumnIsPrivate("giveaways", "claim_instructions");
await assertColumnIsPrivate("quest_rewards", "fulfillment_instructions");

const { error: limiterError } = await client.rpc("consume_app_rate_limit", {
  p_subject_key: "security-audit",
  p_action_name: "read-only-probe",
  p_limit: 1,
  p_window_seconds: 60,
});
if (!limiterError) throw new Error("consume_app_rate_limit is callable by the anonymous role");
if (limiterError.code === "PGRST202") {
  throw new Error("Whole-application hardening migration is not deployed");
}
console.log("PASS consume_app_rate_limit: function exists and anonymous execution is blocked");
