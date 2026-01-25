import { useMemo } from "react";
import type { Trade, TradeStats } from "@/lib/types/trade";

export function useTradeStats(trades: Trade[]): TradeStats {
  return useMemo(() => {
    const closedTrades = trades.filter((t) => t.status === "Closed");
    const totalTrades = trades.length;
    const closedCount = closedTrades.length;

    const winningTrades = closedTrades.filter((t) => (t.totalPNL ?? 0) > 0).length;
    const losingTrades = closedTrades.filter((t) => (t.totalPNL ?? 0) < 0).length;

    const totalPNL = closedTrades.reduce((sum, t) => sum + (t.totalPNL ?? 0), 0);
    const winRate = closedCount > 0 ? (winningTrades / closedCount) * 100 : 0;

    const avgPercentageChange =
      closedCount > 0
        ? closedTrades.reduce((sum, t) => sum + (t.percentage ?? 0), 0) / closedCount
        : 0;

    const avgLeverage =
      totalTrades > 0
        ? trades.reduce((sum, t) => sum + t.leverage, 0) / totalTrades
        : 0;

    const sortedByPNL = [...closedTrades].sort(
      (a, b) => (b.totalPNL ?? 0) - (a.totalPNL ?? 0)
    );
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
