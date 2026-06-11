import { createClient, createServiceRoleClient } from "@/lib/supabase/server";

export const VERIFIED_DISCORD_ROLE_ID = "1393448464884699248";

export async function getGiveawayRequestContext() {
  const supabase = await createClient();
  if (!supabase) return { supabase: null, admin: null, user: null, role: null, discordRoles: [] as string[] };

  const { data: { user } } = await supabase.auth.getUser();
  let role: string | null = null;
  let discordRoles: string[] = [];

  if (user) {
    const { data } = await supabase.from("user_roles").select("role, discord_roles").eq("user_id", user.id).maybeSingle();
    role = data?.role ?? "user";
    discordRoles = data?.discord_roles ?? [];
  }

  return {
    supabase,
    admin: createServiceRoleClient(),
    user,
    role,
    discordRoles,
  };
}

export function isGiveawayAdmin(role: string | null) {
  return role === "admin" || role === "super_admin";
}

export function isGiveawayVerified(discordRoles: string[]) {
  return discordRoles.includes(VERIFIED_DISCORD_ROLE_ID);
}

export function userSnapshot(user: NonNullable<Awaited<ReturnType<typeof getGiveawayRequestContext>>["user"]>) {
  const metadata = user.user_metadata ?? {};
  const discordIdentity = user.identities?.find(
    (identity) => identity.provider === "discord",
  );
  return {
    display_name_snapshot: metadata.full_name || metadata.name || metadata.discord_name || user.email || "Member",
    discord_name_snapshot: metadata.discord_name || metadata.full_name || null,
    discord_user_id_snapshot:
      discordIdentity?.id || metadata.provider_id || null,
    email_snapshot: user.email || null,
    contact_number_snapshot: metadata.contact_number || null,
    country_snapshot: metadata.country || null,
  };
}
