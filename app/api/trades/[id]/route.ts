import { NextRequest, NextResponse } from "next/server";
import type { TradeFormData } from "@/lib/types/trade";
import { getAppRequestContext } from "@/lib/server/appAccess";
import { tradeUpdateSchema } from "@/lib/validations/trade";
import {
  computeTradeDerived,
  describeTradeWriteError,
  mapRowToTrade,
  type TradeRow,
} from "@/lib/server/tradeMapping";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });

  const { data, error } = await supabase
    .from("trades")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return NextResponse.json({ error: "Trade not found" }, { status: 404 });
    }
    console.error("[Journal] Database error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  return NextResponse.json(mapRowToTrade(data as TradeRow));
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });

  const parsed = tradeUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const body: Partial<TradeFormData> = parsed.data;

  const { data: existing, error: fetchError } = await supabase
    .from("trades")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (fetchError) {
    if (fetchError.code === "PGRST116") {
      return NextResponse.json({ error: "Trade not found" }, { status: 404 });
    }
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  // exitPrice: undefined = keep existing, null = mark the trade open again
  const existingExit =
    existing.exit_price === null ? null : Number(existing.exit_price);
  const merged = {
    reasonForEntry: body.reasonForEntry ?? existing.reason_for_entry,
    token: body.token ?? existing.token,
    timeOfTrade: body.timeOfTrade ?? existing.time_of_trade,
    amountCostMargin: body.amountCostMargin ?? Number(existing.amount_cost_margin),
    typeOfTrade: body.typeOfTrade ?? existing.type_of_trade,
    entryPrice: body.entryPrice ?? Number(existing.entry_price),
    exitPrice: body.exitPrice === undefined ? existingExit : body.exitPrice,
    leverage: body.leverage ?? existing.leverage,
    caller: body.caller ?? existing.caller,
  };

  const derived = computeTradeDerived(merged);

  const { data, error } = await supabase
    .from("trades")
    .update({
      reason_for_entry: merged.reasonForEntry,
      token: merged.token,
      time_of_trade: merged.timeOfTrade,
      amount_cost_margin: merged.amountCostMargin,
      type_of_trade: merged.typeOfTrade,
      entry_price: merged.entryPrice,
      exit_price: derived.exitPrice,
      leverage: merged.leverage,
      caller: merged.caller || "",
      percentage: derived.percentage,
      position_notional: derived.positionNotional,
      total_pnl: derived.totalPNL,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    const described = describeTradeWriteError(error);
    return NextResponse.json({ error: described.message }, { status: described.status });
  }

  return NextResponse.json(mapRowToTrade(data as TradeRow));
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });

  const { error } = await supabase
    .from("trades")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("[Journal] Database error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
