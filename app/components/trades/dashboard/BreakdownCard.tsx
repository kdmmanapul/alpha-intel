"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatCurrency } from "@/lib/utils/tradeCalculations";
import type { TokenStats, CallerStats, TradeTypeStats } from "@/lib/types/dashboard";

interface BreakdownRowProps {
  label: string;
  trades: number;
  winRate: number;
  totalPNL: number;
}

function BreakdownRow({ label, trades, winRate, totalPNL }: BreakdownRowProps) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
          <span className="text-xs font-medium text-white font-space-grotesk">
            {label.slice(0, 2).toUpperCase()}
          </span>
        </div>
        <div>
          <p className="text-sm font-medium text-white font-space-grotesk">{label}</p>
          <p className="text-xs text-gray-500 font-space-grotesk">{trades} trades</p>
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-medium font-space-grotesk ${totalPNL >= 0 ? "text-lime-400" : "text-red-400"}`}>
          {formatCurrency(totalPNL)}
        </p>
        <p className={`text-xs font-space-grotesk ${winRate >= 50 ? "text-lime-400/70" : "text-yellow-400/70"}`}>
          {winRate.toFixed(1)}% win
        </p>
      </div>
    </div>
  );
}

interface BreakdownCardProps {
  title: string;
  data: TokenStats[] | CallerStats[] | TradeTypeStats[];
  type: "token" | "caller" | "type";
  maxItems?: number;
}

export default function BreakdownCard({ title, data, type, maxItems = 5 }: BreakdownCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getLabel = (item: TokenStats | CallerStats | TradeTypeStats): string => {
    if (type === "token") return (item as TokenStats).token;
    if (type === "caller") return (item as CallerStats).caller;
    return (item as TradeTypeStats).type;
  };

  const displayData = isExpanded ? data : data.slice(0, maxItems);
  const hasMore = data.length > maxItems;

  if (data.length === 0) {
    return (
      <div
        className="rounded-xl p-4"
        style={{
          background: "rgba(255, 255, 255, 0.05)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <h3 className="text-sm font-medium text-white font-space-grotesk mb-4">{title}</h3>
        <p className="text-gray-500 font-space-grotesk text-sm text-center py-4">No data available</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <h3 className="text-sm font-medium text-white font-space-grotesk mb-4">{title}</h3>
      <div>
        <AnimatePresence mode="wait">
          {displayData.map((item, index) => (
            <motion.div
              key={getLabel(item)}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: index * 0.05 }}
            >
              <BreakdownRow
                label={getLabel(item)}
                trades={item.trades}
                winRate={item.winRate}
                totalPNL={item.totalPNL}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {hasMore && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full mt-3 py-2 text-sm text-gray-400 hover:text-white font-space-grotesk transition-colors"
        >
          {isExpanded ? "Show less" : `Show ${data.length - maxItems} more`}
        </button>
      )}
    </div>
  );
}
