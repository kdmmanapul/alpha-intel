"use client";

import type { Trade } from "@/lib/types/trade";
import type { SortField, SortDirection } from "@/lib/hooks/useTradeFilters";
import TradeRow from "./TradeRow";

interface TradeTableProps {
  trades: Trade[];
  sortField?: SortField;
  sortDirection?: SortDirection;
  onSort?: (field: SortField) => void;
  onEdit?: (trade: Trade) => void;
  onDelete?: (trade: Trade) => void;
  onShare?: (trade: Trade) => void;
  onCloseTrade?: (trade: Trade) => void;
}

const columns: { key: SortField | string; label: string; sortable: boolean }[] = [
  { key: "token", label: "Token", sortable: false },
  { key: "timeOfTrade", label: "Time", sortable: true },
  { key: "amountCostMargin", label: "Margin", sortable: true },
  { key: "typeOfTrade", label: "Type", sortable: false },
  { key: "entryPrice", label: "Entry", sortable: false },
  { key: "exitPrice", label: "Exit", sortable: false },
  { key: "percentage", label: "PNL %", sortable: true },
  { key: "leverage", label: "Lev", sortable: true },
  { key: "totalPNL", label: "PNL", sortable: true },
  { key: "caller", label: "Caller", sortable: false },
  { key: "notes", label: "Notes", sortable: false },
  { key: "actions", label: "", sortable: false },
];

export default function TradeTable({
  trades,
  sortField,
  sortDirection,
  onSort,
  onEdit,
  onDelete,
  onShare,
  onCloseTrade,
}: TradeTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full min-w-[1200px]">
        <thead>
          <tr style={{ background: "rgba(255, 255, 255, 0.05)" }}>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-3 py-3 text-left text-xs font-medium text-gray-400 font-space-grotesk uppercase tracking-wider ${
                  col.sortable ? "cursor-pointer hover:text-white" : ""
                }`}
                onClick={() => col.sortable && onSort?.(col.key as SortField)}
              >
                <div className="flex items-center gap-1">
                  {col.label}
                  {col.sortable && sortField === col.key && (
                    <span className="text-lime-400">
                      {sortDirection === "asc" ? "↑" : "↓"}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {trades.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center">
                <div className="flex flex-col items-center justify-center">
                  <svg
                    className="w-12 h-12 text-gray-600 mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  <p className="text-gray-400 font-space-grotesk">No trades found</p>
                  <p className="text-sm text-gray-500 font-space-grotesk mt-1">
                    Start logging your trades to see them here
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            trades.map((trade) => (
              <TradeRow
                key={trade.id}
                trade={trade}
                onEdit={onEdit}
                onDelete={onDelete}
                onShare={onShare}
                onCloseTrade={onCloseTrade}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
