"use client";

import type { TradeFilters as TradeFiltersType } from "@/lib/types/trade";
import { TRADE_TYPES, TRADE_STATUSES } from "@/lib/types/trade";

interface TradeFiltersProps {
  filters: TradeFiltersType;
  onFilterChange: <K extends keyof TradeFiltersType>(
    key: K,
    value: TradeFiltersType[K]
  ) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  uniqueTokens: string[];
  uniqueCallers: string[];
}

export default function TradeFilters({
  filters,
  onFilterChange,
  onReset,
  hasActiveFilters,
  uniqueTokens,
  uniqueCallers,
}: TradeFiltersProps) {
  const inputStyle = {
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  };

  const selectStyle = {
    ...inputStyle,
    appearance: "none" as const,
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 12px center",
  };

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.03)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div className="flex flex-wrap items-end gap-4">
        {/* Date Range */}
        <div className="flex gap-2">
          <div className="space-y-1.5">
            <label className="block text-xs text-gray-400 font-space-grotesk">
              From
            </label>
            <input
              type="date"
              value={filters.dateFrom ?? ""}
              onChange={(e) => onFilterChange("dateFrom", e.target.value || undefined)}
              className="px-3 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50"
              style={inputStyle}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs text-gray-400 font-space-grotesk">
              To
            </label>
            <input
              type="date"
              value={filters.dateTo ?? ""}
              onChange={(e) => onFilterChange("dateTo", e.target.value || undefined)}
              className="px-3 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50"
              style={inputStyle}
            />
          </div>
        </div>

        {/* Token */}
        <div className="space-y-1.5">
          <label className="block text-xs text-gray-400 font-space-grotesk">Token</label>
          <select
            value={filters.token ?? ""}
            onChange={(e) =>
              onFilterChange("token", e.target.value || undefined)
            }
            className="pl-3 pr-8 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 cursor-pointer"
            style={selectStyle}
          >
            <option value="" className="bg-[#1a1a1a]">
              All
            </option>
            {uniqueTokens.map((token) => (
              <option key={token} value={token} className="bg-[#1a1a1a]">
                {token}
              </option>
            ))}
          </select>
        </div>

        {/* Caller */}
        <div className="space-y-1.5">
          <label className="block text-xs text-gray-400 font-space-grotesk">Caller</label>
          <select
            value={filters.caller ?? ""}
            onChange={(e) =>
              onFilterChange("caller", e.target.value || undefined)
            }
            className="pl-3 pr-8 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 cursor-pointer"
            style={selectStyle}
          >
            <option value="" className="bg-[#1a1a1a]">
              All
            </option>
            {uniqueCallers.map((caller) => (
              <option key={caller} value={caller} className="bg-[#1a1a1a]">
                {caller}
              </option>
            ))}
          </select>
        </div>

        {/* Type */}
        <div className="space-y-1.5">
          <label className="block text-xs text-gray-400 font-space-grotesk">Type</label>
          <select
            value={filters.typeOfTrade ?? "All"}
            onChange={(e) =>
              onFilterChange(
                "typeOfTrade",
                e.target.value === "All" ? undefined : (e.target.value as "Long" | "Short")
              )
            }
            className="pl-3 pr-8 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 cursor-pointer"
            style={selectStyle}
          >
            <option value="All" className="bg-[#1a1a1a]">
              All
            </option>
            {TRADE_TYPES.map((type) => (
              <option key={type} value={type} className="bg-[#1a1a1a]">
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <label className="block text-xs text-gray-400 font-space-grotesk">Status</label>
          <select
            value={filters.status ?? "All"}
            onChange={(e) =>
              onFilterChange(
                "status",
                e.target.value === "All" ? undefined : (e.target.value as "Open" | "Closed")
              )
            }
            className="pl-3 pr-8 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 cursor-pointer"
            style={selectStyle}
          >
            <option value="All" className="bg-[#1a1a1a]">
              All
            </option>
            {TRADE_STATUSES.map((status) => (
              <option key={status} value={status} className="bg-[#1a1a1a]">
                {status}
              </option>
            ))}
          </select>
        </div>

        {/* Reason */}
        <div className="space-y-1.5">
          <label className="block text-xs text-gray-400 font-space-grotesk">Reason</label>
          <input
            type="text"
            value={filters.reasonForEntry ?? ""}
            onChange={(e) =>
              onFilterChange("reasonForEntry", e.target.value || undefined)
            }
            placeholder="Search..."
            className="px-3 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 w-32"
            style={inputStyle}
          />
        </div>

        {/* Leverage Range */}
        <div className="flex gap-2">
          <div className="space-y-1.5">
            <label className="block text-xs text-gray-400 font-space-grotesk">
              Min Lev
            </label>
            <input
              type="number"
              value={filters.minLeverage ?? ""}
              onChange={(e) =>
                onFilterChange(
                  "minLeverage",
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
              placeholder="1"
              className="px-3 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 w-16"
              style={inputStyle}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs text-gray-400 font-space-grotesk">
              Max Lev
            </label>
            <input
              type="number"
              value={filters.maxLeverage ?? ""}
              onChange={(e) =>
                onFilterChange(
                  "maxLeverage",
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
              placeholder="125"
              className="px-3 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 w-16"
              style={inputStyle}
            />
          </div>
        </div>

        {/* Reset Button */}
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="px-3 py-2 rounded-lg text-sm font-medium font-space-grotesk text-gray-400 hover:text-white border border-white/10 hover:border-white/20 transition-colors"
          >
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}
