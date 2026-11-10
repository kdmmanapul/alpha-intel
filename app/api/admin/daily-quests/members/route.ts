import { NextRequest, NextResponse } from "next/server";
import {
  getQuestRequestContext,
  getQuestUserDirectory,
  isQuestAdmin,
} from "@/lib/server/dailyQuest";
import { pointAdjustmentSchema } from "@/lib/validations/dailyQuest";

export async function GET() {
  const { admin, role } = await getQuestRequestContext();
  if (!admin || !isQuestAdmin(role))
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 },
    );
  const [
    { data: accounts, error },
    { data: transactions, error: transactionError },
  ] = await Promise.all([
    admin
      .from("point_accounts")
      .select("*")
      .order("lifetime_earned", { ascending: false })
      .limit(500),
    admin
      .from("point_transactions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(250),
  ]);
  if (error || transactionError)
    return NextResponse.json(
      {
        error: error?.message || transactionError?.message,
      },
      { status: 500 },
    );
  const userIds = (accounts ?? []).map((account) => account.user_id);
  const [{ data: streaks, error: streakError }, users] = await Promise.all([
    userIds.length
      ? admin.from("member_streaks").select("*").in("user_id", userIds)
      : Promise.resolve({ data: [], error: null }),
    getQuestUserDirectory(admin, userIds),
  ]);
  if (streakError)
    return NextResponse.json({ error: streakError.message }, { status: 500 });
  const streakByUser = new Map(
    (streaks ?? []).map((streak) => [streak.user_id, streak]),
  );
  return NextResponse.json({
    accounts: (accounts ?? []).map((account) => ({
      ...account,
      streak: streakByUser.get(account.user_id) ?? null,
      profile: users.get(account.user_id) ?? null,
    })),
    transactions: transactions ?? [],
  });
}
export async function POST(request: NextRequest) {
  const { admin, user, role } = await getQuestRequestContext();
  if (!admin || !user || !isQuestAdmin(role))
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 },
    );
  const parsed = pointAdjustmentSchema.safeParse(await request.json());
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message },
      { status: 400 },
    );
  const { data, error } = await admin.rpc("adjust_member_points", {
    p_user_id: parsed.data.user_id,
    p_amount: parsed.data.amount,
    p_reason: parsed.data.reason,
    p_actor: user.id,
  });
  return error
    ? NextResponse.json({ error: error.message }, { status: 409 })
    : NextResponse.json(data);
}
