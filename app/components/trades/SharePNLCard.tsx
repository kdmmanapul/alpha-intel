"use client";

import { forwardRef, useMemo } from "react";
import Image from "next/image";
import { format, parseISO } from "date-fns";
import type { Trade } from "@/lib/types/trade";
import { formatCurrency, formatPercentage } from "@/lib/utils/tradeCalculations";

interface SharePNLCardProps {
  trade: Trade;
  hideAmount?: boolean;
}

const SharePNLCard = forwardRef<HTMLDivElement, SharePNLCardProps>(
  ({ trade, hideAmount = false }, ref) => {
    const isProfit = trade.totalPNL >= 0;
    const formattedDate = format(parseISO(trade.timeOfTrade), "MMM d, yyyy");

    const percentageText = formatPercentage(trade.percentage);
    const pnlText = hideAmount ? "" : formatCurrency(trade.totalPNL);

    const fontSizes = useMemo(() => {
      const combinedLength = percentageText.length + pnlText.length;

      if (combinedLength > 20) {
        return { percentage: "2.25rem", pnl: "1rem" };
      }
      if (combinedLength > 16) {
        return { percentage: "2.5rem", pnl: "1.125rem" };
      }
      if (combinedLength > 12) {
        return { percentage: "3rem", pnl: "1.25rem" };
      }
      return { percentage: "3rem", pnl: "1.5rem" };
    }, [percentageText.length, pnlText.length]);

    return (
      <div
        ref={ref}
        className="w-[400px] p-6 rounded-2xl relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #141614 0%, #1a1f1a 100%)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        {/* Background glow effect */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: isProfit
              ? "radial-gradient(circle at 50% 80%, rgba(162, 254, 0, 0.3) 0%, transparent 60%)"
              : "radial-gradient(circle at 50% 80%, rgba(239, 68, 68, 0.3) 0%, transparent 60%)",
          }}
        />

        {/* Content */}
        <div className="relative z-10">
          {/* Header with logo */}
          <div className="flex items-center justify-between mb-6">
            <Image
              src="/images/ai_logo.png"
              alt="Alpha Intel"
              width={120}
              height={32}
              className="h-8 w-auto object-contain"
            />
            <span className="text-xs text-gray-500 font-space-grotesk">
              {formattedDate}
            </span>
          </div>

          {/* Token and Type */}
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-3xl font-bold text-white font-space-grotesk">
              {trade.token}
            </h2>
            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold font-space-grotesk ${
                trade.typeOfTrade === "Long"
                  ? "bg-lime-500/20 text-lime-400 border border-lime-500/30"
                  : "bg-red-500/20 text-red-400 border border-red-500/30"
              }`}
            >
              {trade.typeOfTrade}
            </span>
            <span className="px-2 py-1 rounded-lg text-sm font-medium font-space-grotesk bg-white/10 text-gray-300">
              {trade.leverage}x
            </span>
          </div>

          {/* PNL Display */}
          <div className="mb-6">
            <p className="text-sm text-gray-400 font-space-grotesk mb-1">
              {isProfit ? "Profit" : "Loss"}
            </p>
            <div className="flex items-baseline gap-3 flex-wrap">
              <span
                className={`font-bold font-space-grotesk ${
                  isProfit ? "text-lime-400" : "text-red-400"
                }`}
                style={{ fontSize: fontSizes.percentage }}
              >
                {percentageText}
              </span>
              {!hideAmount && (
                <span
                  className={`font-semibold font-space-grotesk ${
                    isProfit ? "text-lime-400/70" : "text-red-400/70"
                  }`}
                  style={{ fontSize: fontSizes.pnl }}
                >
                  {pnlText}
                </span>
              )}
            </div>
          </div>

          {/* Trade Details */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-white/5">
            <div>
              <p className="text-xs text-gray-500 font-space-grotesk mb-1">Entry</p>
              <p className="text-sm text-white font-space-grotesk font-medium">
                ${(trade.entryPrice ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-space-grotesk mb-1">Exit</p>
              <p className="text-sm text-white font-space-grotesk font-medium">
                ${(trade.exitPrice ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
              </p>
            </div>
            {!hideAmount && (
              <div>
                <p className="text-xs text-gray-500 font-space-grotesk mb-1">Margin</p>
                <p className="text-sm text-white font-space-grotesk font-medium">
                  {formatCurrency(trade.amountCostMargin)}
                </p>
              </div>
            )}
            {trade.caller && (
              <div>
                <p className="text-xs text-gray-500 font-space-grotesk mb-1">Caller</p>
                <p className="text-sm text-purple-400 font-space-grotesk font-medium">
                  {trade.caller}
                </p>
              </div>
            )}
          </div>

          {/* Footer branding */}
          <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-center">
            <p className="text-xs text-gray-500 font-space-grotesk">
              Track your trades at{" "}
              <span className="text-lime-400">alphaintelmedia.com</span>
            </p>
          </div>
        </div>
      </div>
    );
  }
);

SharePNLCard.displayName = "SharePNLCard";

export default SharePNLCard;
