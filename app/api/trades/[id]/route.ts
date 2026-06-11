import { NextRequest, NextResponse } from "next/server";
import type { TradeFormData } from "@/lib/types/trade";
import { getAppRequestContext } from "@/lib/server/appAccess";
import { tradeUpdateSchema } from "@/lib/validations/trade";

interface TradeRow {
  id: string;
  user_id: string;
  reason_for_entry: string;
  token: string;
  time_of_trade: string;
  amount_cost_margin: number;
  type_of_trade: "Long" | "Short";
  entry_price: number;
  exit_price: number;
  leverage: number;
  caller: string;
  percentage: number;
  position_notional: number;
  total_pnl: number;
  created_at: string;
  updated_at: string;
}

function mapRowToTrade(row: TradeRow) {
  return {
    id: row.id,
    reasonForEntry: row.reason_for_entry,
    token: row.token,
    timeOfTrade: row.time_of_trade,
    amountCostMargin: Number(row.amount_cost_margin),
    typeOfTrade: row.type_of_trade,
    entryPrice: Number(row.entry_price),
    exitPrice: Number(row.exit_price),
    leverage: row.leverage,
    caller: row.caller,
    percentage: Number(row.percentage),
    positionNotional: Number(row.position_notional),
    totalPNL: Number(row.total_pnl),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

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
    return NextResponse.json({ error: error.message }, { status: 500 });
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

  const merged = {
    reasonForEntry: body.reasonForEntry ?? existing.reason_for_entry,
    token: body.token ?? existing.token,
    timeOfTrade: body.timeOfTrade ?? existing.time_of_trade,
    amountCostMargin: body.amountCostMargin ?? Number(existing.amount_cost_margin),
    typeOfTrade: body.typeOfTrade ?? existing.type_of_trade,
    entryPrice: body.entryPrice ?? Number(existing.entry_price),
    exitPrice: body.exitPrice ?? Number(existing.exit_price),
    leverage: body.leverage ?? existing.leverage,
    caller: body.caller ?? existing.caller,
  };

  const positionNotional = merged.amountCostMargin * merged.leverage;

  const direction = merged.typeOfTrade === "Long" ? 1 : -1;
  const priceDiff = merged.exitPrice - merged.entryPrice;
  const rawPnlPercent = (priceDiff / merged.entryPrice) * direction * merged.leverage;
  const percentage = Math.round(rawPnlPercent * 10000) / 100;
  const totalPNL = Math.round(merged.amountCostMargin * rawPnlPercent * 100) / 100;

  const { data, error } = await supabase
    .from("trades")
    .update({
      reason_for_entry: merged.reasonForEntry,
      token: merged.token,
      time_of_trade: merged.timeOfTrade,
      amount_cost_margin: merged.amountCostMargin,
      type_of_trade: merged.typeOfTrade,
      entry_price: merged.entryPrice,
      exit_price: merged.exitPrice,
      leverage: merged.leverage,
      caller: merged.caller || "",
      percentage,
      position_notional: positionNotional,
      total_pnl: totalPNL,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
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
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
