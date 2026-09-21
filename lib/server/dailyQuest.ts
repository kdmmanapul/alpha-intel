import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import type { QuestMemberIdentity } from "@/lib/types/dailyQuest";
import { hasVerifiedDiscordRole, isAdmin } from "@/lib/types/roles";

export async function getQuestRequestContext() {
  const supabase = await createClient();
  if (!supabase)
    return {
      supabase: null,
      admin: null,
      user: null,
      role: null,
      discordRoles: [] as string[],
    };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let role: string | null = null;
  let discordRoles: string[] = [];
  if (user) {
    const { data } = await supabase
      .from("user_roles")
      .select("role, discord_roles")
      .eq("user_id", user.id)
      .maybeSingle();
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

export function isQuestAdmin(role: string | null) {
  return isAdmin(role);
}
export function isQuestVerified(discordRoles: string[]) {
  return hasVerifiedDiscordRole(discordRoles);
}

export function getManilaDate(value = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);
}

export function getEffectiveStreak<
  T extends { current_streak: number; last_active_date: string | null },
>(streak: T | null, today = getManilaDate()) {
  if (!streak?.last_active_date) return streak;
  const todayDate = new Date(`${today}T00:00:00+08:00`);
  const lastDate = new Date(`${streak.last_active_date}T00:00:00+08:00`);
  const ageDays = Math.round(
    (todayDate.getTime() - lastDate.getTime()) / 86_400_000,
  );
  return ageDays > 1 ? { ...streak, current_streak: 0 } : streak;
}

type QuestAdminClient = NonNullable<ReturnType<typeof createServiceRoleClient>>;

export async function consumeQuestRateLimit(
  admin: QuestAdminClient,
  userId: string,
  action: string,
  limit: number,
  windowSeconds: number,
) {
  const { data, error } = await admin.rpc("consume_quest_rate_limit", {
    p_subject_key: userId,
    p_action_name: action,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw error;
  return data === true;
}

export async function getQuestUserDirectory(
  admin: QuestAdminClient,
  userIds: string[],
) {
  const wanted = new Set(userIds);
  const directory = new Map<string, QuestMemberIdentity>();
  if (!wanted.size) return directory;

  for (let page = 1; page <= 100 && directory.size < wanted.size; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 1000,
    });
    if (error) throw error;
    for (const user of data.users) {
      if (!wanted.has(user.id)) continue;
      directory.set(user.id, {
        display_name:
          user.user_metadata?.full_name ||
          user.user_metadata?.discord_name ||
          user.email ||
          "Member",
        discord_name:
          user.user_metadata?.discord_name ||
          user.user_metadata?.full_name ||
          null,
        email: user.email || null,
        avatar_url:
          user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
      });
    }
    if (data.users.length < 1000) break;
  }
  return directory;
}

export function isQuestOpen(
  quest: {
    quest_type: string;
    status: string;
    starts_at?: string | null;
    ends_at?: string | null;
  },
  now = new Date(),
) {
  if (quest.status !== "published") return false;
  // Engagement Quests are bounded by their Target Post, not by a schedule: an
  // admin opens and closes them by choosing which post the quest points at.
  if (quest.quest_type === "daily" || quest.quest_type === "engagement") return true;
  return Boolean(
    quest.starts_at &&
    quest.ends_at &&
    new Date(quest.starts_at) <= now &&
    new Date(quest.ends_at) >= now,
  );
}

