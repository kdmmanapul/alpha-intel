import { NextRequest, NextResponse } from "next/server";
import { consumeAppRateLimit, getAppRequestContext } from "@/lib/server/appAccess";
import {
  accountDeletionSchema,
  getAccountDeletionBlocker,
} from "@/lib/validations/account";

const SUPPORT_EMAIL = "team@alphaintelmedia.com";

/**
 * Permanently delete the signed-in member's account (Apple 5.1.1(v),
 * Google Play account deletion policy).
 *
 * Deleting the auth user cascades to every table holding the member's own
 * data; staff/audit references are cleared instead of blocking the delete.
 * See supabase/migrations/20261112090000_account_deletion.sql.
 *
 * Storage: every bucket is admin-write-only, so members own no files and
 * there is nothing to remove from storage here.
 */
export async function DELETE(request: NextRequest) {
  const { supabase, admin, user } = await getAppRequestContext();
  if (!supabase || !admin) {
    return NextResponse.json({ error: "Account service is not configured" }, { status: 500 });
  }
  if (!user) {
    return NextResponse.json({ error: "Sign in to delete your account" }, { status: 401 });
  }

  try {
    if (!(await consumeAppRateLimit(admin, user.id, "account_delete", 5, 3600))) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait an hour and try again." },
        { status: 429, headers: { "Retry-After": "3600" } },
      );
    }
  } catch {
    return NextResponse.json({ error: "Unable to verify request limit" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const parsed = accountDeletionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Type DELETE to confirm account deletion" },
      { status: 400 },
    );
  }

  // Read the role with the service role so a missing/blocked RLS read can
  // never be mistaken for "not an admin".
  const { data: roleRow, error: roleError } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (roleError) {
    return NextResponse.json({ error: "Unable to verify your account. Please try again." }, { status: 503 });
  }
  const blocker = getAccountDeletionBlocker(roleRow?.role);
  if (blocker) {
    return NextResponse.json({ error: blocker }, { status: 403 });
  }

  // Pending reward redemptions reserved catalog stock. Cancel them first so
  // the stock returns to other members; the refunded points are deleted with
  // the account a moment later. Best effort: a failure here must not block
  // the member's right to delete.
  const { data: pending } = await admin
    .from("reward_redemptions")
    .select("id")
    .eq("user_id", user.id)
    .eq("status", "pending");
  for (const redemption of pending ?? []) {
    const { error } = await admin.rpc("refund_reward_redemption", {
      p_redemption_id: redemption.id,
      p_status: "cancelled",
      p_actor: user.id,
      p_note: "Member deleted their account",
    });
    if (error) console.error("[account] Could not release a pending redemption before deletion:", error.message);
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("[account] Account deletion failed:", deleteError.message);
    return NextResponse.json(
      {
        error: `We couldn't delete your account right now. Please try again, or email ${SUPPORT_EMAIL} and we'll delete it for you.`,
      },
      { status: 500 },
    );
  }

  // Rate-limit counters are keyed by user id; drop them so the id is not left behind.
  await Promise.allSettled([
    admin.from("app_action_limits").delete().eq("subject_key", user.id),
    admin.from("quest_action_limits").delete().eq("subject_key", user.id),
  ]);

  // Clear the session cookies. The user no longer exists, so the server-side
  // revoke may fail; supabase-js still removes the local session in that case.
  try {
    await supabase.auth.signOut();
  } catch {
    // The client signs out as well.
  }

  return NextResponse.json({ success: true });
}
