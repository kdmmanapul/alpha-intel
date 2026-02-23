import { useMemo } from "react";
import type { Trade, TradeStats } from "@/lib/types/trade";

export function useTradeStats(trades: Trade[]): TradeStats {
  return useMemo(() => {
    const totalTrades = trades.length;

    const winningTrades = trades.filter((t) => t.totalPNL > 0).length;
    const losingTrades = trades.filter((t) => t.totalPNL < 0).length;

    const totalPNL = trades.reduce((sum, t) => sum + t.totalPNL, 0);
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

    const avgPercentageChange =
      totalTrades > 0
        ? trades.reduce((sum, t) => sum + (t.percentage ?? 0), 0) / totalTrades
        : 0;

    const avgLeverage =
      totalTrades > 0
        ? trades.reduce((sum, t) => sum + t.leverage, 0) / totalTrades
        : 0;

    const sortedByPNL = [...trades].sort((a, b) => b.totalPNL - a.totalPNL);
    const bestTrade = sortedByPNL[0] ?? null;
    const worstTrade = sortedByPNL[sortedByPNL.length - 1] ?? null;

    return {
      totalPNL,
      totalTrades,
      winningTrades,
      losingTrades,
      winRate,
      avgPercentageChange,
      avgLeverage,
      bestTrade,
      worstTrade,
    };
  }, [trades]);
}
