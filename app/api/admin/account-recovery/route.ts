import { NextRequest, NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { accountRecoverySchema } from "@/lib/validations/accountRecovery";
import { consumeAppRateLimit, getAppRequestContext } from "@/lib/server/appAccess";
import { getTrustedOrigin } from "@/lib/server/redirects";
import { isAdmin, isSuperAdmin } from "@/lib/types/roles";
import { getVerifiedDiscordUserId } from "@/lib/auth/discordIdentity";

type AdminClient = NonNullable<Awaited<ReturnType<typeof getAppRequestContext>>["admin"]>;

async function listUsers(admin: AdminClient) {
  const users: User[] = [];
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < 1000) break;
  }
  return users;
}

async function writeAudit(
  admin: AdminClient,
  payload: Record<string, unknown>,
) {
  const { error } = await admin.from("auth_account_recovery_audit").insert(payload);
  if (error) throw error;
}

export async function GET() {
  const { admin, role } = await getAppRequestContext();
  if (!admin || !isSuperAdmin(role)) {
    return NextResponse.json({ error: "Super-admin access required" }, { status: 403 });
  }

  try {
    const [users, auditResult, roleResult] = await Promise.all([
      listUsers(admin),
      admin
        .from("auth_account_recovery_audit")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      admin.from("user_roles").select("user_id, role"),
    ]);
    if (auditResult.error) throw auditResult.error;
    if (roleResult.error) throw roleResult.error;
    const roles = new Map((roleResult.data ?? []).map((item) => [item.user_id, item.role]));

    return NextResponse.json({
      accounts: users
        .filter((user) => user.email && !user.email_confirmed_at)
        .map((user) => ({
          id: user.id,
          email: user.email,
          created_at: user.created_at,
          last_sign_in_at: user.last_sign_in_at ?? null,
          display_name:
            user.user_metadata?.full_name ||
            user.user_metadata?.discord_name ||
            user.user_metadata?.name ||
            null,
          discord_name:
            user.user_metadata?.discord_name || user.user_metadata?.full_name || null,
          // Shown as ownership evidence, so it must come from the identity
          // Discord verified, never from member-editable user_metadata.
          discord_user_id: getVerifiedDiscordUserId(user),
          role: roles.get(user.id) ?? "user",
        }))
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
      audit: auditResult.data ?? [],
    });
  } catch (error) {
    console.error("[Account Recovery] Unable to load workspace", error);
    return NextResponse.json(
      { error: "Unable to load account recovery. Confirm the audit migration is deployed." },
      { status: 503 },
    );
  }
}

export async function POST(request: NextRequest) {
  const { admin, user: actor, role } = await getAppRequestContext();
  if (!admin || !actor || !isSuperAdmin(role)) {
    return NextResponse.json({ error: "Super-admin access required" }, { status: 403 });
  }

  try {
    if (!(await consumeAppRateLimit(admin, actor.id, "account_recovery", 5, 3600))) {
      return NextResponse.json(
        { error: "Too many recovery attempts. Try again later." },
        { status: 429 },
      );
    }
  } catch {
    return NextResponse.json({ error: "Unable to verify the recovery rate limit" }, { status: 503 });
  }

  const parsed = accountRecoverySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid recovery request" },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const { data: targetResult, error: targetError } = await admin.auth.admin.getUserById(input.user_id);
  const target = targetResult.user;
  if (targetError || !target || !target.email) {
    return NextResponse.json({ error: "The selected account no longer exists" }, { status: 404 });
  }
  if (target.email_confirmed_at) {
    return NextResponse.json(
      { error: "Confirmed accounts require the separate identity-review process" },
      { status: 409 },
    );
  }

  // Privileged accounts are never recoverable through this tool: reassigning
  // an admin's email would hand over their admin access.
  const { data: targetRole } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", target.id)
    .maybeSingle();
  if (isAdmin(targetRole?.role ?? null) || target.id === actor.id) {
    return NextResponse.json(
      { error: "Admin accounts (and your own) cannot be recovered with this tool" },
      { status: 403 },
    );
  }

  const originalEmail = target.email.toLowerCase();
  if (originalEmail === input.replacement_email) {
    return NextResponse.json({ error: "Enter a different replacement email" }, { status: 400 });
  }

  try {
    const users = await listUsers(admin);
    if (users.some((candidate) => candidate.id !== target.id && candidate.email?.toLowerCase() === input.replacement_email)) {
      return NextResponse.json({ error: "That replacement email is already in use" }, { status: 409 });
    }
  } catch {
    return NextResponse.json({ error: "Unable to verify the replacement email" }, { status: 503 });
  }

  const baseAudit = {
    target_user_id: target.id,
    actor_user_id: actor.id,
    old_email: originalEmail,
    new_email: input.replacement_email,
    ownership_method: input.ownership_method,
    reason: input.reason,
  };

  try {
    await writeAudit(admin, {
      ...baseAudit,
      event_type: "requested",
      details: { target_created_at: target.created_at },
    });
  } catch (error) {
    console.error("[Account Recovery] Audit write failed before recovery", error);
    return NextResponse.json(
      { error: "Recovery was not started because the audit event could not be recorded" },
      { status: 503 },
    );
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(target.id, {
    email: input.replacement_email,
    email_confirm: true,
  });
  if (updateError) {
    await writeAudit(admin, {
      ...baseAudit,
      event_type: "failed",
      error_code: updateError.code || "email_update_failed",
    }).catch(() => undefined);
    return NextResponse.json({ error: "Unable to update the account email" }, { status: 409 });
  }

  const redirectTo = `${getTrustedOrigin(request.url)}/auth/confirm?flow=recovery&next=%2Fauth%2Freset-password`;
  const { error: resetError } = await admin.auth.resetPasswordForEmail(
    input.replacement_email,
    { redirectTo },
  );

  if (resetError) {
    const { error: rollbackError } = await admin.auth.admin.updateUserById(target.id, {
      email: originalEmail,
      email_confirm: false,
    });
    await writeAudit(admin, {
      ...baseAudit,
      event_type: "failed",
      error_code: resetError.code || "reset_delivery_failed",
      details: { rollback_failed: Boolean(rollbackError) },
    }).catch(() => undefined);
    return NextResponse.json(
      {
        error: rollbackError
          ? "Reset delivery failed and the email rollback needs manual review"
          : "Reset delivery failed; the original email was restored",
      },
      { status: 502 },
    );
  }

  try {
    await writeAudit(admin, {
      ...baseAudit,
      event_type: "succeeded",
      details: { password_reset_sent: true },
    });
  } catch (error) {
    console.error("[Account Recovery] Success audit write failed", error);
    await writeAudit(admin, {
      ...baseAudit,
      event_type: "failed",
      error_code: "success_audit_failed",
      details: { account_updated: true, password_reset_sent: true },
    }).catch(() => undefined);
    return NextResponse.json(
      { error: "Account recovered, but the final audit record needs manual review" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    message: "Email recovered and a password-reset link was sent to the replacement address.",
  });
}
