"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import type { Trade } from "@/lib/types/trade";
import { formatCurrency, formatPercentage } from "@/lib/utils/tradeCalculations";

interface TradeCardProps {
  trade: Trade;
  onEdit?: (trade: Trade) => void;
  onDelete?: (trade: Trade) => void;
}

export default function TradeCard({ trade, onEdit, onDelete }: TradeCardProps) {
  const formattedDate = format(parseISO(trade.timeOfTrade), "MMM d, yyyy HH:mm");

  return (
    <Link
      href={`/trades/${trade.id}`}
      className="block rounded-xl p-4 transition-all hover:scale-[1.01]"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Header Row */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold text-white font-space-grotesk">
            {trade.token}
          </span>
          <span
            className={`px-2 py-0.5 rounded text-xs font-medium font-space-grotesk ${
              trade.typeOfTrade === "Long"
                ? "bg-lime-500/20 text-lime-400"
                : "bg-red-500/20 text-red-400"
            }`}
          >
            {trade.typeOfTrade}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span
            className={`px-2 py-0.5 rounded text-xs font-medium font-space-grotesk ${
              trade.status === "Closed"
                ? "bg-blue-500/20 text-blue-400"
                : "bg-yellow-500/20 text-yellow-400"
            }`}
          >
            {trade.status}
          </span>

          {/* Action Buttons */}
          <div className="flex items-center ml-2">
            {onEdit && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onEdit(trade);
                }}
                className="p-1.5 text-gray-400 hover:text-white transition-colors"
                title="Edit"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDelete(trade);
                }}
                className="p-1.5 text-gray-400 hover:text-red-400 transition-colors"
                title="Delete"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reason */}
      <p className="text-sm text-gray-400 font-space-grotesk mb-3 line-clamp-1">
        {trade.reasonForEntry}
      </p>

      {/* Time & Caller */}
      <div className="flex items-center gap-2 text-xs text-gray-500 font-space-grotesk mb-3">
        <span>{formattedDate}</span>
        {trade.caller && (
          <>
            <span className="text-gray-600">•</span>
            <span className="text-gray-400">{trade.caller}</span>
          </>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-gray-500 font-space-grotesk">Entry</p>
          <p className="text-sm text-gray-300 font-space-grotesk">
            {trade.entryPrice.toFixed(4)}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-space-grotesk">Exit</p>
          <p className="text-sm text-gray-300 font-space-grotesk">
            {trade.exitPrice?.toFixed(4) ?? "—"}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-space-grotesk">Leverage</p>
          <p className="text-sm text-gray-300 font-space-grotesk">{trade.leverage}x</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-space-grotesk">Margin</p>
          <p className="text-sm text-gray-300 font-space-grotesk">
            {formatCurrency(trade.amountCostMargin)}
          </p>
        </div>
      </div>

      {/* PNL Footer */}
      <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center">
        <div>
          <p className="text-xs text-gray-500 font-space-grotesk">PNL</p>
          <p
            className={`text-lg font-semibold font-space-grotesk ${
              trade.totalPNL !== null
                ? trade.totalPNL >= 0
                  ? "text-lime-400"
                  : "text-red-400"
                : "text-gray-500"
            }`}
          >
            {trade.totalPNL !== null ? formatCurrency(trade.totalPNL) : "—"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500 font-space-grotesk">Percentage</p>
          <p
            className={`text-lg font-semibold font-space-grotesk ${
              trade.percentage !== null
                ? trade.percentage >= 0
                  ? "text-lime-400"
                  : "text-red-400"
                : "text-gray-500"
            }`}
          >
            {trade.percentage !== null ? formatPercentage(trade.percentage) : "—"}
          </p>
        </div>
      </div>
    </Link>
  );
}
