import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { hasCoursesAccess, isAdmin } from "@/lib/types/roles";

export async function getAppRequestContext() {
  const supabase = await createClient();
  if (!supabase) {
    return {
      supabase: null,
      admin: null,
      user: null,
      role: null,
      discordRoles: [] as string[],
      isAdmin: false,
      hasMemberAccess: false,
    };
  }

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
    isAdmin: isAdmin(role),
    hasMemberAccess: hasCoursesAccess(role, discordRoles),
  };
}

export function parseBoundedInteger(
  value: string | null,
  fallback: number,
  minimum: number,
  maximum: number,
) {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(parsed, minimum), maximum);
}

export function sanitizeFilterTerm(value: string | null, maxLength = 100) {
  return value
    ?.trim()
    .slice(0, maxLength)
    .replace(/[,%()\\]/g, " ")
    .replace(/\s+/g, " ");
}

export function getClientIp(request: Request) {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

type AppAdminClient = NonNullable<ReturnType<typeof createServiceRoleClient>>;

export async function consumeAppRateLimit(
  admin: AppAdminClient,
  subjectKey: string,
  actionName: string,
  limit: number,
  windowSeconds: number,
) {
  const { data, error } = await admin.rpc("consume_app_rate_limit", {
    p_subject_key: subjectKey,
    p_action_name: actionName,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw error;
  return data === true;
}
