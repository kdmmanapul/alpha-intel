import { NextRequest, NextResponse } from "next/server";
import { getAppRequestContext } from "@/lib/server/appAccess";
import { basicJournalSettingsSchema } from "@/lib/validations/basicJournal";

const DEFAULT_SETTINGS = {
  capital: 0,
  lossPerTrade: "",
  slHitPerDay: "",
};

export async function GET() {
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) {
    return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("basic_journal_settings")
    .select("capital, loss_per_trade, sl_hit_per_day")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("[Journal] Database error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json(DEFAULT_SETTINGS);
  }

  return NextResponse.json({
    capital: Number(data.capital),
    lossPerTrade: data.loss_per_trade,
    slHitPerDay: data.sl_hit_per_day,
  });
}

export async function PUT(request: NextRequest) {
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) {
    return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });
  }

  const parsed = basicJournalSettingsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const body = parsed.data;

  const { error } = await supabase
    .from("basic_journal_settings")
    .upsert({
      user_id: user.id,
      capital: body.capital,
      loss_per_trade: body.lossPerTrade,
      sl_hit_per_day: body.slHitPerDay,
    });

  if (error) {
    console.error("[Journal] Database error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  return NextResponse.json({
    capital: body.capital,
    lossPerTrade: body.lossPerTrade,
    slHitPerDay: body.slHitPerDay,
  });
}
