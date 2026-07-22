"use client";

import { forwardRef, useMemo } from "react";
import Image from "next/image";
import type { Trade } from "@/lib/types/trade";
import { formatCurrency, formatPercentage } from "@/lib/utils/tradeCalculations";
import { useTradeTimezone } from "@/lib/hooks/useTradeTimezone";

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
}

/** The card always drives traffic back to Alpha Intel, whichever style is picked. */
const BRAND_WEBSITE = "alphaintelmedia.com";

export const PNL_CARD_THEMES: Record<PnlCardTheme, ThemeConfig> = {
  alphaIntel: {
    label: "Alpha Intel",
    baseColor: "#0F110F",
    background: "linear-gradient(160deg, #171A17 0%, #0F110F 55%, #0C0E0C 100%)",
    accentRgb: "162, 254, 0",
    accent: "#A2FE00",
  },
  mexc: {
    label: "MEXC",
    baseColor: "#080D18",
    background: "linear-gradient(160deg, #101A2E 0%, #0A1120 55%, #070B14 100%)",
    accentRgb: "45, 108, 240",
    accent: "#3B82F6",
  },
};

const LOSS_COLOR = "#FB7185";
const LOSS_RGB = "244, 63, 94";
const OPEN_COLOR = "#FBBF24";
const OPEN_RGB = "251, 191, 36";

interface SharePNLCardProps {
  trade: Trade;
  hideAmount?: boolean;
  theme?: PnlCardTheme;
}

function BrandLogo({ theme }: { theme: PnlCardTheme }) {
  if (theme === "mexc") {
    // Inline mark so the html-to-image export never taints the canvas.
    return (
      <div className="flex items-center gap-2">
        <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden>
          <path
            d="M4 24 L12 8 L16 16 L20 8 L28 24 L22 24 L18 16 L16 20 L14 16 L10 24 Z"
            fill="#3B82F6"
          />
        </svg>
        <span
          className="font-space-grotesk"
          style={{
            fontWeight: 800,
            fontSize: "20px",
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
          }}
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
      className="h-7 w-auto object-contain"
    />
  );
}

function DirectionIcon({ isLong, color }: { isLong: boolean; color: string }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
      {isLong ? (
        <path d="M5 1 L9 8 L1 8 Z" fill={color} />
      ) : (
        <path d="M5 9 L1 2 L9 2 Z" fill={color} />
      )}
    </svg>
  );
}

function DetailCell({
  label,
  value,
  valueColor = "#FFFFFF",
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div className="min-w-0">
      <p
        className="font-space-grotesk mb-1"
        style={{
          fontSize: "9px",
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.38)",
          fontWeight: 600,
        }}
      >
        {label}
      </p>
      <p
        className="font-space-grotesk truncate"
        style={{ fontSize: "13px", fontWeight: 600, color: valueColor }}
      >
        {value}
      </p>
    </div>
  );
}

const SharePNLCard = forwardRef<HTMLDivElement, SharePNLCardProps>(
  ({ trade, hideAmount = false, theme = "alphaIntel" }, ref) => {
    const config = PNL_CARD_THEMES[theme] ?? PNL_CARD_THEMES.alphaIntel;
    const { timezone } = useTradeTimezone();

    const isOpen = trade.isOpen;
    const isProfit = trade.totalPNL >= 0;
    const isLong = trade.typeOfTrade === "Long";

    // Open positions have no realised PnL to headline yet.
    const valueColor = isOpen ? OPEN_COLOR : isProfit ? config.accent : LOSS_COLOR;
    const glowRgb = isOpen ? OPEN_RGB : isProfit ? config.accentRgb : LOSS_RGB;

    const formattedDate = useMemo(() => {
      const date = new Date(trade.timeOfTrade);
      if (Number.isNaN(date.getTime())) return "";
      return new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(date);
    }, [trade.timeOfTrade, timezone]);

    const headlineText = isOpen ? "OPEN" : formatPercentage(trade.percentage);
    // Entry already appears in the detail grid, so an open card needs no subtitle.
    const subText = isOpen || hideAmount ? "" : formatCurrency(trade.totalPNL);

    const headlineSize = useMemo(() => {
      const length = headlineText.length;
      if (length > 12) return "2.4rem";
      if (length > 9) return "2.9rem";
      if (length > 7) return "3.3rem";
      return "3.6rem";
    }, [headlineText]);

    return (
      <div
        ref={ref}
        className="w-[400px] relative overflow-hidden"
        style={{
          background: config.background,
          borderRadius: "20px",
          border: "1px solid rgba(255, 255, 255, 0.09)",
          padding: "26px",
        }}
      >
        {/* Ambient glow tied to the result */}
        <div
          className="absolute pointer-events-none"
          style={{
            inset: "-30% -20% auto -20%",
            height: "70%",
            background: `radial-gradient(ellipse at 50% 0%, rgba(${glowRgb}, 0.16) 0%, transparent 70%)`,
          }}
        />
        <div
          className="absolute pointer-events-none"
          style={{
            inset: "auto -25% -35% -25%",
            height: "75%",
            background: `radial-gradient(ellipse at 50% 100%, rgba(${glowRgb}, 0.22) 0%, transparent 68%)`,
          }}
        />

        {/* Soft diagonal sheen for depth */}
        <div
          className="absolute pointer-events-none"
          style={{
            top: "-40%",
            right: "-30%",
            width: "70%",
            height: "110%",
            transform: "rotate(18deg)",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.022) 50%, transparent 100%)",
          }}
        />

        {/* Glass top highlight */}
        <div
          className="absolute pointer-events-none"
          style={{
            top: 0,
            left: "12%",
            right: "12%",
            height: "1px",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 50%, transparent 100%)",
          }}
        />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-7">
            <BrandLogo theme={theme} />
            <span
              className="font-space-grotesk"
              style={{
                fontSize: "10px",
                letterSpacing: "0.08em",
                color: "rgba(255,255,255,0.4)",
                border: "1px solid rgba(255,255,255,0.09)",
                borderRadius: "999px",
                padding: "4px 10px",
              }}
            >
              {formattedDate}
            </span>
          </div>

          {/* Ticker + direction + leverage */}
          <div className="flex items-center gap-2.5 mb-6">
            <h2
              className="font-space-grotesk"
              style={{
                fontSize: "26px",
                fontWeight: 700,
                color: "#FFFFFF",
                letterSpacing: "-0.02em",
              }}
            >
              {trade.token}
            </h2>
            <span
              className="font-space-grotesk inline-flex items-center gap-1.5"
              style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.06em",
                padding: "4px 9px",
                borderRadius: "6px",
                color: isLong ? "#A3E635" : "#FB7185",
                background: isLong ? "rgba(163,230,53,0.12)" : "rgba(251,113,133,0.12)",
                border: `1px solid ${isLong ? "rgba(163,230,53,0.28)" : "rgba(251,113,133,0.28)"}`,
              }}
            >
              <DirectionIcon isLong={isLong} color={isLong ? "#A3E635" : "#FB7185"} />
              {trade.typeOfTrade.toUpperCase()}
            </span>
            <span
              className="font-space-grotesk"
              style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.04em",
                padding: "4px 9px",
                borderRadius: "6px",
                color: "rgba(255,255,255,0.72)",
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {trade.leverage}×
            </span>
          </div>

          {/* Headline result */}
          <div className="mb-7">
            <p
              className="font-space-grotesk mb-1.5"
              style={{
                fontSize: "10px",
                fontWeight: 600,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.42)",
              }}
            >
              {isOpen ? "Open Position" : isProfit ? "Profit" : "Loss"}
            </p>
            <div className="flex items-baseline gap-3 flex-wrap">
              <span
                className="font-space-grotesk"
                style={{
                  fontSize: headlineSize,
                  fontWeight: 800,
                  lineHeight: 1,
                  letterSpacing: "-0.035em",
                  color: valueColor,
                  textShadow: `0 0 34px rgba(${glowRgb}, 0.45)`,
                }}
              >
                {headlineText}
              </span>
              {subText && (
                <span
                  className="font-space-grotesk"
                  style={{
                    fontSize: "16px",
                    fontWeight: 600,
                    color: valueColor,
                    opacity: 0.62,
                  }}
                >
                  {subText}
                </span>
              )}
            </div>
          </div>

          {/* Trade details */}
          <div
            style={{
              background: "rgba(255,255,255,0.035)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: "14px",
              padding: "16px",
            }}
          >
            <div className="grid grid-cols-2 gap-y-4 gap-x-4">
              <DetailCell label="Entry" value={formatCurrency(trade.entryPrice)} />
              <DetailCell
                label="Exit"
                value={isOpen ? "Still open" : formatCurrency(trade.exitPrice)}
                valueColor={isOpen ? OPEN_COLOR : "#FFFFFF"}
              />
              {!hideAmount && (
                <DetailCell label="Margin" value={formatCurrency(trade.amountCostMargin)} />
              )}
              {trade.caller && (
                <DetailCell label="Caller" value={trade.caller} valueColor="#C4B5FD" />
              )}
            </div>
          </div>

          {/* Footer */}
          <div
            className="mt-5 pt-4 flex items-center justify-center"
            style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
          >
            <p
              className="font-space-grotesk"
              style={{ fontSize: "11px", color: "rgba(255,255,255,0.42)" }}
            >
              Track your trades at{" "}
              <span style={{ color: config.accent, fontWeight: 600 }}>{BRAND_WEBSITE}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }
);

SharePNLCard.displayName = "SharePNLCard";

export default SharePNLCard;
