import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: trades, error } = await supabase
    .from("trades")
    .select("*")
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!trades || trades.length === 0) {
    return NextResponse.json({
      totalPNL: 0,
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      winRate: 0,
      avgPercentageChange: 0,
      avgLeverage: 0,
      bestTrade: null,
      worstTrade: null,
    });
  }

  let totalPNL = 0;
  let winningTrades = 0;
  let losingTrades = 0;
  let totalPercentage = 0;
  let totalLeverage = 0;
  let bestTrade = null;
  let worstTrade = null;
  let bestPNL = -Infinity;
  let worstPNL = Infinity;

  for (const trade of trades) {
    const pnl = Number(trade.total_pnl);
    totalPNL += pnl;

    if (pnl > 0) {
      winningTrades++;
    } else if (pnl < 0) {
      losingTrades++;
    }

    totalPercentage += Number(trade.percentage);
    totalLeverage += trade.leverage;

    if (pnl > bestPNL) {
      bestPNL = pnl;
      bestTrade = trade;
    }
    if (pnl < worstPNL) {
      worstPNL = pnl;
      worstTrade = trade;
    }
  }

  const mapTrade = (t: typeof trades[0]) => t ? ({
    id: t.id,
    reasonForEntry: t.reason_for_entry,
    token: t.token,
    timeOfTrade: t.time_of_trade,
    amountCostMargin: Number(t.amount_cost_margin),
    typeOfTrade: t.type_of_trade,
    entryPrice: Number(t.entry_price),
    exitPrice: Number(t.exit_price),
    leverage: t.leverage,
    startMoney: Number(t.start_money),
    caller: t.caller,
    percentage: Number(t.percentage),
    positionNotional: Number(t.position_notional),
    totalPNL: Number(t.total_pnl),
    endMoney: Number(t.end_money),
    createdAt: t.created_at,
    updatedAt: t.updated_at,
  }) : null;

  return NextResponse.json({
    totalPNL: Math.round(totalPNL * 100) / 100,
    totalTrades: trades.length,
    winningTrades,
    losingTrades,
    winRate: trades.length > 0
      ? Math.round((winningTrades / trades.length) * 10000) / 100
      : 0,
    avgPercentageChange: trades.length > 0
      ? Math.round((totalPercentage / trades.length) * 100) / 100
      : 0,
    avgLeverage: trades.length > 0
      ? Math.round((totalLeverage / trades.length) * 100) / 100
      : 0,
    bestTrade: mapTrade(bestTrade),
    worstTrade: mapTrade(worstTrade),
  });
}
