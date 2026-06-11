import { NextRequest, NextResponse } from "next/server";
import { getAppRequestContext } from "@/lib/server/appAccess";
import type { TradeDatabaseRow } from "@/lib/types/trade";

function getDateFilterFromPeriod(period: string): Date | null {
  const now = new Date();
  switch (period) {
    case '7d':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case '30d':
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case '60d':
      return new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    case 'all':
    default:
      return null;
  }
}

export async function GET(request: NextRequest) {
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const period = searchParams.get('period') || 'all';
  const dateFilter = getDateFilterFromPeriod(period);

  const trades: TradeDatabaseRow[] = [];
  const pageSize = 1000;
  for (let offset = 0; offset < 20_000; offset += pageSize) {
    let query = supabase
      .from("trades")
      .select("*")
      .eq("user_id", user.id)
      .range(offset, offset + pageSize - 1);
    if (dateFilter) query = query.gte("time_of_trade", dateFilter.toISOString());
    const { data, error } = await query;
    if (error) return NextResponse.json({ error: "Unable to load trade statistics" }, { status: 500 });
    trades.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
    if (offset + pageSize >= 20_000) {
      return NextResponse.json({ error: "Statistics range is too large; choose a shorter period" }, { status: 413 });
    }
  }

  if (trades.length === 0) {
    return NextResponse.json({
      totalPNL: 0,
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      winRate: 0,
      avgPercentageChange: 0,
      avgLeverage: 0,
      grossProfit: 0,
      grossLoss: 0,
      profitFactor: 0,
      avgWinPNL: 0,
      avgLossPNL: 0,
      largestWin: 0,
      largestLoss: 0,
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
  let grossProfit = 0;
  let grossLoss = 0;
  let totalWinPNL = 0;
  let totalLossPNL = 0;
  let largestWin = 0;
  let largestLoss = 0;

  for (const trade of trades) {
    const pnl = Number(trade.total_pnl);
    totalPNL += pnl;

    if (pnl > 0) {
      winningTrades++;
      grossProfit += pnl;
      totalWinPNL += pnl;
      if (pnl > largestWin) {
        largestWin = pnl;
      }
    } else if (pnl < 0) {
      losingTrades++;
      grossLoss += Math.abs(pnl);
      totalLossPNL += Math.abs(pnl);
      if (pnl < largestLoss) {
        largestLoss = pnl;
      }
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

  const mapTrade = (t: TradeDatabaseRow | null) => t ? ({
    id: t.id,
    reasonForEntry: t.reason_for_entry,
    token: t.token,
    timeOfTrade: t.time_of_trade,
    amountCostMargin: Number(t.amount_cost_margin),
    typeOfTrade: t.type_of_trade,
    entryPrice: Number(t.entry_price),
    exitPrice: Number(t.exit_price),
    leverage: t.leverage,
    caller: t.caller,
    percentage: Number(t.percentage),
    positionNotional: Number(t.position_notional),
    totalPNL: Number(t.total_pnl),
    createdAt: t.created_at,
    updatedAt: t.updated_at,
  }) : null;

  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0;
  const avgWinPNL = winningTrades > 0 ? totalWinPNL / winningTrades : 0;
  const avgLossPNL = losingTrades > 0 ? totalLossPNL / losingTrades : 0;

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
    grossProfit: Math.round(grossProfit * 100) / 100,
    grossLoss: Math.round(grossLoss * 100) / 100,
    profitFactor: profitFactor === Infinity ? 999 : Math.round(profitFactor * 100) / 100,
    avgWinPNL: Math.round(avgWinPNL * 100) / 100,
    avgLossPNL: Math.round(avgLossPNL * 100) / 100,
    largestWin: Math.round(largestWin * 100) / 100,
    largestLoss: Math.round(largestLoss * 100) / 100,
    bestTrade: mapTrade(bestTrade),
    worstTrade: mapTrade(worstTrade),
  });
}
