"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { format } from "date-fns";
import type { CalendarDay } from "@/lib/hooks/useTradeCalendar";
import { formatCurrency, formatPercentage } from "@/lib/utils/tradeCalculations";

interface CalendarDaySheetProps {
  isOpen: boolean;
  onClose: () => void;
  day: CalendarDay | null;
}

export default function CalendarDaySheet({
  isOpen,
  onClose,
  day,
}: CalendarDaySheetProps) {
  if (!day) return null;

  const hasProfit = day.totalPNL > 0;
  const hasLoss = day.totalPNL < 0;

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

          {/* Desktop Drawer */}
          <motion.div
            className="hidden lg:block fixed top-0 right-0 bottom-0 w-96 z-50 overflow-y-auto"
            style={{
              background: "linear-gradient(145deg, rgba(32, 34, 32, 0.98) 0%, rgba(20, 22, 20, 0.98) 100%)",
              borderLeft: "1px solid rgba(255, 255, 255, 0.1)",
            }}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div className="p-5">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-white font-space-grotesk">
                    {format(day.date, "EEEE, MMMM d")}
                  </h3>
                  <p className="text-sm text-gray-400 font-space-grotesk">
                    {day.tradeCount} {day.tradeCount === 1 ? "trade" : "trades"}
                  </p>
                </div>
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

              {/* Day Summary */}
              <div
                className="rounded-xl p-4 mb-6"
                style={{
                  background: hasProfit
                    ? "rgba(132, 204, 22, 0.1)"
                    : hasLoss
                    ? "rgba(239, 68, 68, 0.1)"
                    : "rgba(255, 255, 255, 0.05)",
                  border: hasProfit
                    ? "1px solid rgba(132, 204, 22, 0.2)"
                    : hasLoss
                    ? "1px solid rgba(239, 68, 68, 0.2)"
                    : "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                <p className="text-xs text-gray-400 font-space-grotesk mb-1">
                  Day&apos;s PNL
                </p>
                <p
                  className={`text-2xl font-bold font-space-grotesk ${
                    hasProfit ? "text-lime-400" : hasLoss ? "text-red-400" : "text-white"
                  }`}
                >
                  {formatCurrency(day.totalPNL)}
                </p>
              </div>

              {/* Trades List */}
              <div className="space-y-3">
                {day.trades.map((trade) => (
                  <Link
                    key={trade.id}
                    href={`/trades/${trade.id}`}
                    className="block rounded-xl p-4 transition-all hover:bg-white/5"
                    style={{
                      background: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white font-space-grotesk">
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
                        {trade.caller && (
                          <span className="px-2 py-0.5 rounded text-xs font-medium font-space-grotesk bg-purple-500/20 text-purple-400">
                            {trade.caller}
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-sm font-semibold font-space-grotesk ${
                          trade.status === "Closed"
                            ? "bg-blue-500/20 text-blue-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        } px-2 py-0.5 rounded`}
                      >
                        {trade.status}
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 font-space-grotesk mb-3 line-clamp-1">
                      {trade.reasonForEntry}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-400 font-space-grotesk">
                        {trade.leverage}x leverage
                      </div>
                      <div className="text-right">
                        {trade.totalPNL !== null ? (
                          <span
                            className={`text-sm font-semibold font-space-grotesk ${
                              trade.totalPNL >= 0 ? "text-lime-400" : "text-red-400"
                            }`}
                          >
                            {formatCurrency(trade.totalPNL)}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500 font-space-grotesk">
                            Open
                          </span>
                        )}
                        {trade.percentage !== null && (
                          <span
                            className={`text-xs ml-2 ${
                              trade.percentage >= 0 ? "text-lime-400/70" : "text-red-400/70"
                            }`}
                          >
                            ({formatPercentage(trade.percentage)})
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Mobile Bottom Sheet */}
          <motion.div
            className="lg:hidden fixed inset-x-0 bottom-0 z-50 rounded-t-2xl p-5 max-h-[80vh] overflow-y-auto"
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
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-white font-space-grotesk">
                  {format(day.date, "EEEE, MMMM d")}
                </h3>
                <p className="text-sm text-gray-400 font-space-grotesk">
                  {day.tradeCount} {day.tradeCount === 1 ? "trade" : "trades"}
                </p>
              </div>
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

            {/* Day Summary */}
            <div
              className="rounded-xl p-4 mb-6"
              style={{
                background: hasProfit
                  ? "rgba(132, 204, 22, 0.1)"
                  : hasLoss
                  ? "rgba(239, 68, 68, 0.1)"
                  : "rgba(255, 255, 255, 0.05)",
                border: hasProfit
                  ? "1px solid rgba(132, 204, 22, 0.2)"
                  : hasLoss
                  ? "1px solid rgba(239, 68, 68, 0.2)"
                  : "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <p className="text-xs text-gray-400 font-space-grotesk mb-1">
                Day&apos;s PNL
              </p>
              <p
                className={`text-2xl font-bold font-space-grotesk ${
                  hasProfit ? "text-lime-400" : hasLoss ? "text-red-400" : "text-white"
                }`}
              >
                {formatCurrency(day.totalPNL)}
              </p>
            </div>

            {/* Trades List */}
            <div className="space-y-3">
              {day.trades.map((trade) => (
                <Link
                  key={trade.id}
                  href={`/trades/${trade.id}`}
                  className="block rounded-xl p-4 transition-all"
                  style={{
                    background: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-white font-space-grotesk">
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
                      {trade.caller && (
                        <span className="px-2 py-0.5 rounded text-xs font-medium font-space-grotesk bg-purple-500/20 text-purple-400">
                          {trade.caller}
                        </span>
                      )}
                    </div>
                    {trade.totalPNL !== null ? (
                      <span
                        className={`text-sm font-semibold font-space-grotesk ${
                          trade.totalPNL >= 0 ? "text-lime-400" : "text-red-400"
                        }`}
                      >
                        {formatCurrency(trade.totalPNL)}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-500 font-space-grotesk">
                        Open
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 font-space-grotesk line-clamp-1">
                    {trade.reasonForEntry}
                  </p>
                </Link>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
