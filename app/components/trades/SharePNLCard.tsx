"use client";

import { forwardRef, useMemo } from "react";
import Image from "next/image";
import { format, parseISO } from "date-fns";
import type { Trade } from "@/lib/types/trade";
import { formatCurrency, formatPercentage } from "@/lib/utils/tradeCalculations";

export type PnlCardTheme = "alphaIntel" | "mexc";

interface ThemeConfig {
  label: string;
  /** Solid base colour used for the html-to-image export background. */
  baseColor: string;
  background: string;
  /** Accent RGB triplet used for the profit glow + highlights. */
  accentRgb: string;
  /** Accent colour used for a winning trade + branding chrome. */
  accent: string;
  website: string;
}

export const PNL_CARD_THEMES: Record<PnlCardTheme, ThemeConfig> = {
  alphaIntel: {
    label: "Alpha Intel",
    baseColor: "#141614",
    background: "linear-gradient(135deg, #141614 0%, #1a1f1a 100%)",
    accentRgb: "162, 254, 0",
    accent: "#A2FE00",
    website: "alphaintelmedia.com",
  },
  mexc: {
    label: "MEXC",
    baseColor: "#0A1020",
    background: "linear-gradient(135deg, #0A1020 0%, #111C33 100%)",
    accentRgb: "35, 100, 237",
    accent: "#2364ED",
    website: "mexc.com",
  },
};

const LOSS_COLOR = "#F87171";
const LOSS_RGB = "239, 68, 68";

interface SharePNLCardProps {
  trade: Trade;
  hideAmount?: boolean;
  theme?: PnlCardTheme;
}

function BrandLogo({ theme }: { theme: PnlCardTheme }) {
  if (theme === "mexc") {
    // Same-origin/inline mark so the html-to-image export never taints the canvas.
    return (
      <div className="flex items-center gap-2">
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden>
          <path d="M4 24 L12 8 L16 16 L20 8 L28 24 L22 24 L18 16 L16 20 L14 16 L10 24 Z" fill="#2364ED" />
        </svg>
        <span
          className="font-space-grotesk"
          style={{ fontWeight: 800, fontSize: "22px", letterSpacing: "-0.02em", color: "#FFFFFF" }}
        >
          MEXC
        </span>
      </div>
    );
  }

  return (
    <Image
      src="/images/ai_logo.png"
      alt="Alpha Intel"
      width={120}
      height={32}
      className="h-8 w-auto object-contain"
    />
  );
}

const SharePNLCard = forwardRef<HTMLDivElement, SharePNLCardProps>(
  ({ trade, hideAmount = false, theme = "alphaIntel" }, ref) => {
    const config = PNL_CARD_THEMES[theme] ?? PNL_CARD_THEMES.alphaIntel;
    const isProfit = trade.totalPNL >= 0;
    const valueColor = isProfit ? config.accent : LOSS_COLOR;
    const glowRgb = isProfit ? config.accentRgb : LOSS_RGB;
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
          background: config.background,
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        {/* Background glow effect */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(circle at 50% 80%, rgba(${glowRgb}, 0.3) 0%, transparent 60%)`,
          }}
        />

        {/* Content */}
        <div className="relative z-10">
          {/* Header with logo */}
          <div className="flex items-center justify-between mb-6">
            <BrandLogo theme={theme} />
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
                className="font-bold font-space-grotesk"
                style={{ fontSize: fontSizes.percentage, color: valueColor }}
              >
                {percentageText}
              </span>
              {!hideAmount && (
                <span
                  className="font-semibold font-space-grotesk"
                  style={{ fontSize: fontSizes.pnl, color: valueColor, opacity: 0.7 }}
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
              <span style={{ color: config.accent }}>{config.website}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }
);

SharePNLCard.displayName = "SharePNLCard";

export default SharePNLCard;
