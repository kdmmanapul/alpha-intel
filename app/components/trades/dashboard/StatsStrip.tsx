"use client";

import type { DashboardStats } from "@/lib/types/dashboard";
import { formatCurrency } from "@/lib/utils/tradeCalculations";

interface StatsStripProps {
  stats: DashboardStats;
}

interface StatItemProps {
  label: string;
  value: string;
  colorClass?: string;
}

function StatItem({ label, value, colorClass = "text-white" }: StatItemProps) {
  return (
    <div className="flex flex-col min-w-[120px]">
      <p className="text-xs text-gray-400 font-space-grotesk">{label}</p>
      <p className={`text-base font-semibold font-space-grotesk ${colorClass}`}>
        {value}
      </p>
    </div>
  );
}

export default function StatsStrip({ stats }: StatsStripProps) {
  const avgTradePNL = stats.totalTrades > 0 ? stats.totalPNL / stats.totalTrades : 0;
  const avgPNLColor = avgTradePNL >= 0 ? "text-lime-400" : "text-red-400";

  return (
    <div
      className="rounded-xl p-4 overflow-x-auto scrollbar-hide"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div className="flex gap-8 min-w-max">
        <StatItem
          label="Avg Trade PNL"
          value={formatCurrency(avgTradePNL)}
          colorClass={avgPNLColor}
        />
        <StatItem
          label="Largest Win"
          value={formatCurrency(stats.largestWin)}
          colorClass="text-lime-400"
        />
        <StatItem
          label="Largest Loss"
          value={formatCurrency(stats.largestLoss)}
          colorClass="text-red-400"
        />
        <StatItem
          label="Avg Win"
          value={formatCurrency(stats.avgWinPNL)}
          colorClass="text-lime-400"
        />
        <StatItem
          label="Avg Loss"
          value={formatCurrency(stats.avgLossPNL)}
          colorClass="text-red-400"
        />
        <StatItem
          label="Avg Leverage"
          value={`${stats.avgLeverage.toFixed(1)}x`}
        />
      </div>
    </div>
  );
}
