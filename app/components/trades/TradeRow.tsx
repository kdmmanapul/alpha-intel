"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import type { Trade } from "@/lib/types/trade";
import { formatCurrency, formatPercentage, formatNumber } from "@/lib/utils/tradeCalculations";

interface TradeRowProps {
  trade: Trade;
  onEdit?: (trade: Trade) => void;
  onDelete?: (trade: Trade) => void;
}

export default function TradeRow({ trade, onEdit, onDelete }: TradeRowProps) {
  const formattedDate = format(parseISO(trade.timeOfTrade), "MMM d, yyyy HH:mm");

  return (
    <tr className="border-t border-white/5 hover:bg-white/[0.02] transition-colors">
      {/* Reason */}
      <td className="px-3 py-3">
        <Link
          href={`/trades/${trade.id}`}
          className="text-sm text-gray-300 hover:text-white font-space-grotesk line-clamp-1 max-w-[150px]"
          title={trade.reasonForEntry}
        >
          {trade.reasonForEntry}
        </Link>
      </td>

      {/* Token */}
      <td className="px-3 py-3">
        <span className="text-sm text-white font-medium font-space-grotesk">
          {trade.token}
        </span>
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
          {trade.exitPrice ? formatNumber(trade.exitPrice, 4) : "—"}
        </span>
      </td>

      {/* Percentage */}
      <td className="px-3 py-3">
        <span
          className={`text-sm font-medium font-space-grotesk ${
            trade.percentage !== null
              ? trade.percentage >= 0
                ? "text-lime-400"
                : "text-red-400"
              : "text-gray-500"
          }`}
        >
          {trade.percentage !== null ? formatPercentage(trade.percentage) : "—"}
        </span>
      </td>

      {/* Leverage */}
      <td className="px-3 py-3">
        <span className="text-sm text-gray-300 font-space-grotesk">
          {trade.leverage}x
        </span>
      </td>

      {/* Start Money */}
      <td className="px-3 py-3">
        <span className="text-sm text-gray-300 font-space-grotesk">
          {formatCurrency(trade.startMoney)}
        </span>
      </td>

      {/* End Money */}
      <td className="px-3 py-3">
        <span
          className={`text-sm font-space-grotesk ${
            trade.endMoney !== null
              ? trade.endMoney >= trade.startMoney
                ? "text-lime-400"
                : "text-red-400"
              : "text-gray-500"
          }`}
        >
          {trade.endMoney !== null ? formatCurrency(trade.endMoney) : "—"}
        </span>
      </td>

      {/* Total PNL */}
      <td className="px-3 py-3">
        <span
          className={`text-sm font-semibold font-space-grotesk ${
            trade.totalPNL !== null
              ? trade.totalPNL >= 0
                ? "text-lime-400"
                : "text-red-400"
              : "text-gray-500"
          }`}
        >
          {trade.totalPNL !== null ? formatCurrency(trade.totalPNL) : "—"}
        </span>
      </td>

      {/* Caller */}
      <td className="px-3 py-3">
        <span className="text-sm text-gray-400 font-space-grotesk">
          {trade.caller || "—"}
        </span>
      </td>

      {/* Status */}
      <td className="px-3 py-3">
        <span
          className={`inline-flex px-2 py-0.5 rounded text-xs font-medium font-space-grotesk ${
            trade.status === "Closed"
              ? "bg-blue-500/20 text-blue-400"
              : "bg-yellow-500/20 text-yellow-400"
          }`}
        >
          {trade.status}
        </span>
      </td>

      {/* Actions */}
      <td className="px-3 py-3">
        <div className="flex items-center gap-2">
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
