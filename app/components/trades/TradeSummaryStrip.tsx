"use client";

import type { TradeStats } from "@/lib/types/trade";
import { formatCurrency, formatPercentage } from "@/lib/utils/tradeCalculations";

interface TradeSummaryStripProps {
  stats: TradeStats;
}

export default function TradeSummaryStrip({ stats }: TradeSummaryStripProps) {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        {/* Total PNL */}
        <div className="min-w-[100px]">
          <p className="text-xs text-gray-400 font-space-grotesk mb-1">Total PNL</p>
          <p
            className={`text-lg font-semibold font-space-grotesk ${
              stats.totalPNL >= 0 ? "text-lime-400" : "text-red-400"
            }`}
          >
            {formatCurrency(stats.totalPNL)}
          </p>
        </div>

        {/* Total Trades */}
        <div className="min-w-[80px]">
          <p className="text-xs text-gray-400 font-space-grotesk mb-1">Total Trades</p>
          <p className="text-lg font-semibold text-white font-space-grotesk">
            {stats.totalTrades}
          </p>
        </div>

        {/* Open Trades */}
        {(stats.openTrades ?? 0) > 0 && (
          <div className="min-w-[80px]">
            <p className="text-xs text-gray-400 font-space-grotesk mb-1">Open</p>
            <p className="text-lg font-semibold text-amber-400 font-space-grotesk">
              {stats.openTrades}
            </p>
          </div>
        )}

        {/* Win Rate */}
        <div className="min-w-[80px]">
          <p className="text-xs text-gray-400 font-space-grotesk mb-1">Win Rate</p>
          <p
            className={`text-lg font-semibold font-space-grotesk ${
              stats.winRate >= 50 ? "text-lime-400" : "text-yellow-400"
            }`}
          >
            {stats.winRate.toFixed(1)}%
          </p>
        </div>

        {/* Win/Loss */}
        <div className="min-w-[80px]">
          <p className="text-xs text-gray-400 font-space-grotesk mb-1">W / L</p>
          <p className="text-lg font-semibold font-space-grotesk">
            <span className="text-lime-400">{stats.winningTrades}</span>
            <span className="text-gray-500"> / </span>
            <span className="text-red-400">{stats.losingTrades}</span>
          </p>
        </div>

        {/* Avg % Change */}
        <div className="min-w-[100px]">
          <p className="text-xs text-gray-400 font-space-grotesk mb-1">Avg % Change</p>
          <p
            className={`text-lg font-semibold font-space-grotesk ${
              stats.avgPercentageChange >= 0 ? "text-lime-400" : "text-red-400"
            }`}
          >
            {formatPercentage(stats.avgPercentageChange)}
          </p>
        </div>

        {/* Avg Leverage */}
        <div className="min-w-[80px]">
          <p className="text-xs text-gray-400 font-space-grotesk mb-1">Avg Leverage</p>
          <p className="text-lg font-semibold text-white font-space-grotesk">
            {stats.avgLeverage.toFixed(1)}x
          </p>
        </div>
      </div>
    </div>
  );
}
