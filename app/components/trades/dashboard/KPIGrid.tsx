"use client";

import type { DashboardStats } from "@/lib/types/dashboard";
import { formatCurrency } from "@/lib/utils/tradeCalculations";
import KPICard from "./KPICard";

interface KPIGridProps {
  stats: DashboardStats;
}

export default function KPIGrid({ stats }: KPIGridProps) {
  const pnlColor = stats.totalPNL >= 0 ? "text-lime-400" : "text-red-400";
  const winRateColor = stats.winRate >= 50 ? "text-lime-400" : "text-yellow-400";
  const profitFactorColor = stats.profitFactor >= 1.5 ? "text-lime-400" : stats.profitFactor >= 1 ? "text-yellow-400" : "text-red-400";

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <KPICard
        label="Total PNL"
        value={formatCurrency(stats.totalPNL)}
        colorClass={pnlColor}
        subValue={`${stats.winningTrades}W / ${stats.losingTrades}L`}
      />
      <KPICard
        label="Win Rate"
        value={`${stats.winRate.toFixed(1)}%`}
        colorClass={winRateColor}
        subValue={`${stats.totalTrades} trades`}
      />
      <KPICard
        label="Profit Factor"
        value={stats.profitFactor === 999 ? "∞" : stats.profitFactor.toFixed(2)}
        colorClass={profitFactorColor}
        subValue={`Gross: ${formatCurrency(stats.grossProfit)}`}
      />
      <KPICard
        label="Total Trades"
        value={stats.totalTrades}
        colorClass="text-white"
        subValue={`Avg leverage: ${stats.avgLeverage.toFixed(1)}x`}
      />
    </div>
  );
}
