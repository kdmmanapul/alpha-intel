"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import type { Trade } from "@/lib/types/trade";
import { formatCurrency, formatPercentage, formatNumber } from "@/lib/utils/tradeCalculations";

interface TradeRowProps {
  trade: Trade;
  onEdit?: (trade: Trade) => void;
  onDelete?: (trade: Trade) => void;
  onShare?: (trade: Trade) => void;
}

export default function TradeRow({ trade, onEdit, onDelete, onShare }: TradeRowProps) {
  const formattedDate = format(parseISO(trade.timeOfTrade), "MMM d, yyyy HH:mm");

  return (
    <tr className="border-t border-white/5 hover:bg-white/[0.02] transition-colors">
      {/* Token (Primary) */}
      <td className="px-3 py-3">
        <Link
          href={`/trades/${trade.id}`}
          className="text-sm text-white font-semibold font-space-grotesk hover:text-lime-400 transition-colors"
        >
          {trade.token}
        </Link>
      </td>

      {/* Time */}
      <td className="px-3 py-3">
        <span className="text-sm text-gray-400 font-space-grotesk whitespace-nowrap">
          {formattedDate}
        </span>
      </td>

      {/* Margin */}
      <td className="px-3 py-3">
        <span className="text-sm text-gray-300 font-space-grotesk">
          {formatCurrency(trade.amountCostMargin)}
        </span>
      </td>

      {/* Type */}
      <td className="px-3 py-3">
        <span
          className={`inline-flex px-2 py-0.5 rounded text-xs font-medium font-space-grotesk ${
            trade.typeOfTrade === "Long"
              ? "bg-lime-500/20 text-lime-400"
              : "bg-red-500/20 text-red-400"
          }`}
        >
          {trade.typeOfTrade}
        </span>
      </td>

      {/* Entry Price */}
      <td className="px-3 py-3">
        <span className="text-sm text-gray-300 font-space-grotesk">
          {formatNumber(trade.entryPrice, 4)}
        </span>
      </td>

      {/* Exit Price */}
      <td className="px-3 py-3">
        <span className="text-sm text-gray-300 font-space-grotesk">
          {formatNumber(trade.exitPrice, 4)}
        </span>
      </td>

      {/* Percentage */}
      <td className="px-3 py-3">
        <span
          className={`text-sm font-medium font-space-grotesk ${
            (trade.percentage ?? 0) >= 0 ? "text-lime-400" : "text-red-400"
          }`}
        >
          {formatPercentage(trade.percentage)}
        </span>
      </td>

      {/* Leverage */}
      <td className="px-3 py-3">
        <span className="text-sm text-gray-300 font-space-grotesk">
          {trade.leverage}x
        </span>
      </td>

      {/* Total PNL */}
      <td className="px-3 py-3">
        <span
          className={`text-sm font-semibold font-space-grotesk ${
            trade.totalPNL >= 0 ? "text-lime-400" : "text-red-400"
          }`}
        >
          {formatCurrency(trade.totalPNL)}
        </span>
      </td>

      {/* Caller */}
      <td className="px-3 py-3">
        <span className="text-sm text-gray-400 font-space-grotesk">
          {trade.caller || "—"}
        </span>
      </td>

      {/* Notes (formerly Reason) */}
      <td className="px-3 py-3">
        <span
          className="text-sm text-gray-400 font-space-grotesk line-clamp-1 max-w-[120px]"
          title={trade.reasonForEntry}
        >
          {trade.reasonForEntry || "—"}
        </span>
      </td>

      {/* Actions */}
      <td className="px-3 py-3">
        <div className="flex items-center gap-2">
          {onShare && (
            <button
              onClick={() => onShare(trade)}
              className="p-1 text-gray-400 hover:text-lime-400 transition-colors"
              title="Share PNL"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            </button>
          )}
          <Link
            href={`/trades/${trade.id}`}
            className="p-1 text-gray-400 hover:text-lime-400 transition-colors"
            title="View"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </Link>
          {onEdit && (
            <button
              onClick={() => onEdit(trade)}
              className="p-1 text-gray-400 hover:text-white transition-colors"
              title="Edit"
            >
              <svg
                width="16"
                height="16"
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
              onClick={() => onDelete(trade)}
              className="p-1 text-gray-400 hover:text-red-400 transition-colors"
              title="Delete"
            >
              <svg
                width="16"
                height="16"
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
      </td>
    </tr>
  );
}
