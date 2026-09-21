// Creates (or refreshes) a pre-confirmed local development user so the iOS
// simulator can sign in with email + password instead of Discord OAuth.
// The account is a real Supabase user, so RLS policies and role gates behave
// exactly as they do in production. Never run this against a production project.
import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

nextEnv.loadEnvConfig(process.cwd());

const VERIFIED_DISCORD_ROLE_ID = "1393448464884699248";
const ALLOWED_ROLES = ["user", "admin", "super_admin"];
const DEFAULT_EMAIL = "dev-sim@alphaintel.test";
const DEFAULT_PASSWORD = "DevSim!2026";
const DEFAULT_ROLE = "admin";
const USER_PAGE_SIZE = 200;
const MAX_USER_PAGES = 50;

function readFlag(name, fallback) {
  const prefix = `--${name}=`;
  const match = process.argv.slice(2).find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : fallback;
}

// Mirrors passwordValidation in lib/validations/auth.ts. The login form runs
// that schema client-side, so a weaker password would be rejected before it
// ever reaches Supabase.
function getPasswordProblems(value) {
  return [
    [value.length >= 8, "at least 8 characters"],
    [/[a-z]/.test(value), "a lowercase letter"],
    [/[A-Z]/.test(value), "an uppercase letter"],
    [/[0-9]/.test(value), "a number"],
    [/[^a-zA-Z0-9]/.test(value), "a special character"],
  ]
    .filter(([passed]) => !passed)
    .map(([, requirement]) => requirement);
}

async function findUserByEmail(admin, email) {
  const target = email.toLowerCase();
  for (let page = 1; page <= MAX_USER_PAGES; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: USER_PAGE_SIZE,
    });
    if (error) throw new Error(`Could not list existing users: ${error.message}`);

    const found = data.users.find((user) => user.email?.toLowerCase() === target);
    if (found) return found;
    if (data.users.length < USER_PAGE_SIZE) return null;
  }
  return null;
}

function buildUserMetadata(email) {
  return {
    full_name: "Dev Simulator",
    name: "Dev Simulator",
    discord_name: "devsim",
    contact_number: "+10000000000",
    country: "Philippines",
    seeded_by: "scripts/seed-dev-user.mjs",
    email,
  };
}

async function upsertUser(admin, { email, password }) {
  const existing = await findUserByEmail(admin, email);

  if (existing) {
    const { data, error } = await admin.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      user_metadata: { ...existing.user_metadata, ...buildUserMetadata(email) },
    });
    if (error) throw new Error(`Could not refresh the existing user: ${error.message}`);
    return { user: data.user, created: false };
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: buildUserMetadata(email),
  });
  if (error) throw new Error(`Could not create the dev user: ${error.message}`);
  return { user: data.user, created: true };
}

// A trigger (20260208000001_auto_create_user_roles.sql) already inserts a
// user_roles row on signup, so this upserts onto that row rather than adding one.
async function grantAccess(admin, { userId, role }) {
  const { data, error } = await admin
    .from("user_roles")
    .upsert(
      { user_id: userId, role, discord_roles: [VERIFIED_DISCORD_ROLE_ID] },
      { onConflict: "user_id" },
    )
    .select("role, discord_roles")
    .single();

  if (error) throw new Error(`Could not grant roles: ${error.message}`);
  return data;
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed a development user with NODE_ENV=production");
  }

  const email = readFlag("email", process.env.DEV_USER_EMAIL ?? DEFAULT_EMAIL);
  const password = readFlag("password", process.env.DEV_USER_PASSWORD ?? DEFAULT_PASSWORD);
  const role = readFlag("role", process.env.DEV_USER_ROLE ?? DEFAULT_ROLE);

  if (!ALLOWED_ROLES.includes(role)) {
    throw new Error(`Role must be one of ${ALLOWED_ROLES.join(", ")} (received "${role}")`);
  }

  const passwordProblems = getPasswordProblems(password);
  if (passwordProblems.length) {
    throw new Error(`The login form requires a password with ${passwordProblems.join(", ")}`);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local",
    );
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { user, created } = await upsertUser(admin, { email, password });
  const access = await grantAccess(admin, { userId: user.id, role });

  process.stdout.write(
    [
      `${created ? "Created" : "Refreshed"} dev user on ${new URL(url).host}`,
      `  email:         ${email}`,
      `  password:      ${password}`,
      `  user id:       ${user.id}`,
      `  role:          ${access.role}`,
      `  discord_roles: ${JSON.stringify(access.discord_roles)}`,
      "",
      "Sign in through the app's login form. Discord is not required.",
      "",
    ].join("\n"),
  );
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
