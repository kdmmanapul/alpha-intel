"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { TradeFilters as TradeFiltersType } from "@/lib/types/trade";
import { TRADE_TYPES, TRADE_STATUSES } from "@/lib/types/trade";

interface TradeFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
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

export default function TradeFilterSheet({
  isOpen,
  onClose,
  filters,
  onFilterChange,
  onReset,
  hasActiveFilters,
  uniqueTokens,
  uniqueCallers,
}: TradeFilterSheetProps) {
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
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl p-5 max-h-[80vh] overflow-y-auto"
            style={{
              background: "linear-gradient(145deg, rgba(32, 34, 32, 0.98) 0%, rgba(20, 22, 20, 0.98) 100%)",
              boxShadow: "0px -8px 40px rgba(0, 0, 0, 0.5)",
            }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {/* Handle */}
            <div className="flex justify-center mb-4">
              <div className="w-10 h-1 rounded-full bg-gray-600" />
            </div>

            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-white font-space-grotesk">
                Filters
              </h3>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Filter Fields */}
            <div className="space-y-5">
              {/* Date Range */}
              <div>
                <label className="block text-sm text-gray-300 font-space-grotesk mb-2">
                  Date Range
                </label>
                <div className="flex gap-3">
                  <input
                    type="date"
                    value={filters.dateFrom ?? ""}
                    onChange={(e) =>
                      onFilterChange("dateFrom", e.target.value || undefined)
                    }
                    className="flex-1 px-3 py-2.5 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50"
                    style={inputStyle}
                  />
                  <span className="text-gray-500 self-center">to</span>
                  <input
                    type="date"
                    value={filters.dateTo ?? ""}
                    onChange={(e) =>
                      onFilterChange("dateTo", e.target.value || undefined)
                    }
                    className="flex-1 px-3 py-2.5 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Token & Caller Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-300 font-space-grotesk mb-2">
                    Token
                  </label>
                  <select
                    value={filters.token ?? ""}
                    onChange={(e) =>
                      onFilterChange("token", e.target.value || undefined)
                    }
                    className="w-full pl-3 pr-8 py-2.5 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 cursor-pointer"
                    style={selectStyle}
                  >
                    <option value="" className="bg-[#1a1a1a]">
                      All Tokens
                    </option>
                    {uniqueTokens.map((token) => (
                      <option key={token} value={token} className="bg-[#1a1a1a]">
                        {token}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-300 font-space-grotesk mb-2">
                    Caller
                  </label>
                  <select
                    value={filters.caller ?? ""}
                    onChange={(e) =>
                      onFilterChange("caller", e.target.value || undefined)
                    }
                    className="w-full pl-3 pr-8 py-2.5 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 cursor-pointer"
                    style={selectStyle}
                  >
                    <option value="" className="bg-[#1a1a1a]">
                      All Callers
                    </option>
                    {uniqueCallers.map((caller) => (
                      <option key={caller} value={caller} className="bg-[#1a1a1a]">
                        {caller}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Type & Status Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-300 font-space-grotesk mb-2">
                    Type
                  </label>
                  <select
                    value={filters.typeOfTrade ?? "All"}
                    onChange={(e) =>
                      onFilterChange(
                        "typeOfTrade",
                        e.target.value === "All"
                          ? undefined
                          : (e.target.value as "Long" | "Short")
                      )
                    }
                    className="w-full pl-3 pr-8 py-2.5 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 cursor-pointer"
                    style={selectStyle}
                  >
                    <option value="All" className="bg-[#1a1a1a]">
                      All Types
                    </option>
                    {TRADE_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-[#1a1a1a]">
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-300 font-space-grotesk mb-2">
                    Status
                  </label>
                  <select
                    value={filters.status ?? "All"}
                    onChange={(e) =>
                      onFilterChange(
                        "status",
                        e.target.value === "All"
                          ? undefined
                          : (e.target.value as "Open" | "Closed")
                      )
                    }
                    className="w-full pl-3 pr-8 py-2.5 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50 cursor-pointer"
                    style={selectStyle}
                  >
                    <option value="All" className="bg-[#1a1a1a]">
                      All Statuses
                    </option>
                    {TRADE_STATUSES.map((status) => (
                      <option key={status} value={status} className="bg-[#1a1a1a]">
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-sm text-gray-300 font-space-grotesk mb-2">
                  Reason for Entry
                </label>
                <input
                  type="text"
                  value={filters.reasonForEntry ?? ""}
                  onChange={(e) =>
                    onFilterChange("reasonForEntry", e.target.value || undefined)
                  }
                  placeholder="Search by reason..."
                  className="w-full px-3 py-2.5 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50"
                  style={inputStyle}
                />
              </div>

              {/* Leverage Range */}
              <div>
                <label className="block text-sm text-gray-300 font-space-grotesk mb-2">
                  Leverage Range
                </label>
                <div className="flex gap-3">
                  <input
                    type="number"
                    value={filters.minLeverage ?? ""}
                    onChange={(e) =>
                      onFilterChange(
                        "minLeverage",
                        e.target.value ? Number(e.target.value) : undefined
                      )
                    }
                    placeholder="Min"
                    className="flex-1 px-3 py-2.5 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50"
                    style={inputStyle}
                  />
                  <span className="text-gray-500 self-center">to</span>
                  <input
                    type="number"
                    value={filters.maxLeverage ?? ""}
                    onChange={(e) =>
                      onFilterChange(
                        "maxLeverage",
                        e.target.value ? Number(e.target.value) : undefined
                      )
                    }
                    placeholder="Max"
                    className="flex-1 px-3 py-2.5 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50"
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mt-6">
              {hasActiveFilters && (
                <button
                  onClick={() => {
                    onReset();
                    onClose();
                  }}
                  className="flex-1 py-3 rounded-lg text-sm font-medium font-space-grotesk text-gray-300 border border-white/10 hover:border-white/20 transition-colors"
                >
                  Clear All
                </button>
              )}
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-lg text-sm font-medium font-space-grotesk text-[#090B09]"
                style={{
                  background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
                }}
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
