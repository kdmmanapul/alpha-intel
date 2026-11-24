import { NextRequest, NextResponse } from "next/server";
import { getAppRequestContext } from "@/lib/server/appAccess";
import type {
  EquityCurvePoint,
  DayOfWeekStats,
  TokenStats,
  TradeTypeStats,
  CallerStats
} from "@/lib/types/dashboard";
import type { TradeDatabaseRow } from "@/lib/types/trade";

import { applyTradeFilters, parseTradeQuery } from "@/lib/server/tradeQuery";
import { dayKeyInTimezone } from "@/lib/utils/timezone";

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Weekday (0 = Sunday) of a "yyyy-MM-dd" day key. */
function weekdayOfDayKey(dayKey: string): number {
  return new Date(`${dayKey}T00:00:00Z`).getUTCDay();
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

  const parsed = parseTradeQuery(new URL(request.url).searchParams);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { timezone } = parsed.filters;

  const trades: TradeDatabaseRow[] = [];
  const pageSize = 1000;
  for (let offset = 0; offset < 20_000; offset += pageSize) {
    const { data, error } = await applyTradeFilters(
      supabase.from("trades").select("*").eq("user_id", user.id),
      parsed.filters,
    )
      .order("time_of_trade", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);
    if (error) return NextResponse.json({ error: "Unable to load analytics" }, { status: 500 });
    trades.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
    if (offset + pageSize >= 20_000) {
      return NextResponse.json({ error: "Analytics range is too large; choose a shorter period" }, { status: 413 });
    }
  }

  // Open trades (no exit price yet) have no realized PnL to analyze
  const closedTrades = trades.filter(
    (trade) => trade.total_pnl !== null && trade.exit_price !== null,
  );

  if (closedTrades.length === 0) {
    return NextResponse.json({
      equityCurve: [],
      dayOfWeekStats: DAYS_OF_WEEK.map((day, index) => ({
        day,
        dayIndex: index,
        pnl: 0,
        trades: 0,
        winRate: 0,
      })),
      tokenStats: [],
      tradeTypeStats: {
        long: { type: 'Long', trades: 0, winRate: 0, totalPNL: 0, avgPNL: 0 },
        short: { type: 'Short', trades: 0, winRate: 0, totalPNL: 0, avgPNL: 0 },
      },
      callerStats: [],
    });
  }

  // Calculate equity curve
  const equityCurve: EquityCurvePoint[] = [];
  let cumulative = 0;
  const dailyPNL: Map<string, number> = new Map();

  for (const trade of closedTrades) {
    const pnl = Number(trade.total_pnl);
    // Group by the member's calendar day, matching the Trades list and Calendar.
    const date = dayKeyInTimezone(trade.time_of_trade, timezone);
    dailyPNL.set(date, (dailyPNL.get(date) || 0) + pnl);
  }

  const sortedDates = Array.from(dailyPNL.keys()).sort();
  for (const date of sortedDates) {
    const dayPnl = dailyPNL.get(date) || 0;
    cumulative += dayPnl;
    equityCurve.push({
      date,
      pnl: Math.round(dayPnl * 100) / 100,
      cumulative: Math.round(cumulative * 100) / 100,
    });
  }

  // Calculate day of week stats
  const dayOfWeekData: Map<number, { pnl: number; trades: number; wins: number }> = new Map();
  for (let i = 0; i < 7; i++) {
    dayOfWeekData.set(i, { pnl: 0, trades: 0, wins: 0 });
  }

  for (const trade of closedTrades) {
    const dayIndex = weekdayOfDayKey(dayKeyInTimezone(trade.time_of_trade, timezone));
    const pnl = Number(trade.total_pnl);
    const data = dayOfWeekData.get(dayIndex)!;
    data.pnl += pnl;
    data.trades++;
    if (pnl > 0) data.wins++;
  }

  const dayOfWeekStats: DayOfWeekStats[] = DAYS_OF_WEEK.map((day, index) => {
    const data = dayOfWeekData.get(index)!;
    return {
      day,
      dayIndex: index,
      pnl: Math.round(data.pnl * 100) / 100,
      trades: data.trades,
      winRate: data.trades > 0 ? Math.round((data.wins / data.trades) * 10000) / 100 : 0,
    };
  });

  // Calculate token stats
  const tokenData: Map<string, { pnl: number; trades: number; wins: number }> = new Map();

  for (const trade of closedTrades) {
    const token = trade.token;
    const pnl = Number(trade.total_pnl);
    if (!tokenData.has(token)) {
      tokenData.set(token, { pnl: 0, trades: 0, wins: 0 });
    }
    const data = tokenData.get(token)!;
    data.pnl += pnl;
    data.trades++;
    if (pnl > 0) data.wins++;
  }

  const tokenStats: TokenStats[] = Array.from(tokenData.entries())
    .map(([token, data]) => ({
      token,
      trades: data.trades,
      winRate: data.trades > 0 ? Math.round((data.wins / data.trades) * 10000) / 100 : 0,
      totalPNL: Math.round(data.pnl * 100) / 100,
    }))
    .sort((a, b) => b.trades - a.trades)
    .slice(0, 10);

  // Calculate trade type stats
  const longData = { pnl: 0, trades: 0, wins: 0 };
  const shortData = { pnl: 0, trades: 0, wins: 0 };

  for (const trade of closedTrades) {
    const pnl = Number(trade.total_pnl);
    const isLong = trade.type_of_trade === 'Long';
    const data = isLong ? longData : shortData;
    data.pnl += pnl;
    data.trades++;
    if (pnl > 0) data.wins++;
  }

  const tradeTypeStats = {
    long: {
      type: 'Long' as const,
      trades: longData.trades,
      winRate: longData.trades > 0 ? Math.round((longData.wins / longData.trades) * 10000) / 100 : 0,
      totalPNL: Math.round(longData.pnl * 100) / 100,
      avgPNL: longData.trades > 0 ? Math.round((longData.pnl / longData.trades) * 100) / 100 : 0,
    } as TradeTypeStats,
    short: {
      type: 'Short' as const,
      trades: shortData.trades,
      winRate: shortData.trades > 0 ? Math.round((shortData.wins / shortData.trades) * 10000) / 100 : 0,
      totalPNL: Math.round(shortData.pnl * 100) / 100,
      avgPNL: shortData.trades > 0 ? Math.round((shortData.pnl / shortData.trades) * 100) / 100 : 0,
    } as TradeTypeStats,
  };

  // Calculate caller stats
  const callerData: Map<string, { pnl: number; trades: number; wins: number }> = new Map();

  for (const trade of closedTrades) {
    const caller = trade.caller || 'Unknown';
    const pnl = Number(trade.total_pnl);
    if (!callerData.has(caller)) {
      callerData.set(caller, { pnl: 0, trades: 0, wins: 0 });
    }
    const data = callerData.get(caller)!;
    data.pnl += pnl;
    data.trades++;
    if (pnl > 0) data.wins++;
  }

  const callerStats: CallerStats[] = Array.from(callerData.entries())
    .map(([caller, data]) => ({
      caller,
      trades: data.trades,
      winRate: data.trades > 0 ? Math.round((data.wins / data.trades) * 10000) / 100 : 0,
      totalPNL: Math.round(data.pnl * 100) / 100,
    }))
    .sort((a, b) => b.trades - a.trades);

  return NextResponse.json({
    equityCurve,
    dayOfWeekStats,
    tokenStats,
    tradeTypeStats,
    callerStats,
  });
}
