"use client";

import { useState, useRef, useCallback } from "react";
import { toPng } from "html-to-image";
import SharePNLCard, {
  PNL_CARD_THEMES,
  type PnlCardTheme,
} from "../trades/SharePNLCard";
import type { Trade } from "@/lib/types/trade";
import {
  canUseNativeFileShare,
  dataUrlToBase64,
  shareFileNatively,
} from "@/lib/native/shareFile";

interface SharePNLModalProps {
  trade: Trade;
  onClose: () => void;
}

const THEME_ORDER: PnlCardTheme[] = ["alphaIntel", "mexc"];

export default function SharePNLModal({ trade, onClose }: SharePNLModalProps) {
  const [hideAmount, setHideAmount] = useState(false);
  const [theme, setTheme] = useState<PnlCardTheme>("alphaIntel");
  const [isGenerating, setIsGenerating] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const generateImage = useCallback(async (): Promise<string | null> => {
    if (!cardRef.current) return null;

    setIsGenerating(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: PNL_CARD_THEMES[theme].baseColor,
      });
      return dataUrl;
    } catch (error) {
      console.error("Failed to generate image:", error);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, [theme]);

  // Inside the native app browser downloads and the Web Share API are not
  // available, so the PNG is written to the app cache and handed to the OS
  // share sheet (which also offers "Save Image" / "Save to Files").
  const shareImageNatively = useCallback(
    async (dataUrl: string, filename: string, message?: { title: string; text: string }) => {
      try {
        await shareFileNatively({
          filename,
          data: dataUrlToBase64(dataUrl),
          base64: true,
          title: message?.title,
          text: message?.text,
          dialogTitle: message?.title ?? "Save PNL card",
        });
      } catch (error) {
        console.error("Failed to share image:", error);
        alert("Unable to share the image. Please try again.");
      }
    },
    [],
  );

  const handleDownload = useCallback(async () => {
    const dataUrl = await generateImage();
    if (!dataUrl) return;

    const filename = `${trade.token}_${trade.typeOfTrade}_${PNL_CARD_THEMES[theme].label}_PNL.png`;
    if (canUseNativeFileShare()) {
      await shareImageNatively(dataUrl, filename);
      return;
    }

    const link = document.createElement("a");
    link.download = filename;
    link.href = dataUrl;
    link.click();
  }, [generateImage, shareImageNatively, trade.token, trade.typeOfTrade, theme]);

  const handleCopyToClipboard = useCallback(async () => {
    const dataUrl = await generateImage();
    if (!dataUrl) return;

    try {
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      alert("Image copied to clipboard!");
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      alert("Failed to copy. Try downloading instead.");
    }
  }, [generateImage]);

  const handleShare = useCallback(async () => {
    const dataUrl = await generateImage();
    if (!dataUrl) return;

    if (canUseNativeFileShare()) {
      await shareImageNatively(dataUrl, `${trade.token}_PNL.png`, {
        title: `${trade.token} Trade PNL`,
        text: `Check out my ${trade.token} ${trade.typeOfTrade} trade!`,
      });
      return;
    }

    try {
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const file = new File([blob], `${trade.token}_PNL.png`, { type: "image/png" });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${trade.token} Trade PNL`,
          text: `Check out my ${trade.token} ${trade.typeOfTrade} trade!`,
        });
      } else {
        await handleCopyToClipboard();
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        console.error("Failed to share:", error);
      }
    }
  }, [generateImage, shareImageNatively, trade.token, trade.typeOfTrade, handleCopyToClipboard]);

  return (
    <div className="flex flex-col items-center">
      {/* Header */}
      <div className="w-full mb-6 text-center">
        <h2 className="text-xl font-bold text-white font-space-grotesk mb-1">
          Share Your Trade
        </h2>
        <p className="text-sm text-gray-400 font-space-grotesk">
          Generate a shareable image of your PNL
        </p>
      </div>

      {/* Theme / partner logo picker */}
      <div className="w-full max-w-[400px] mb-4">
        <p className="text-xs text-gray-400 font-space-grotesk mb-2">Card style</p>
        <div
          className="flex rounded-lg p-1 gap-1"
          style={{
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          {THEME_ORDER.map((key) => {
            const active = theme === key;
            const config = PNL_CARD_THEMES[key];
            return (
              <button
                key={key}
                onClick={() => setTheme(key)}
                className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium font-space-grotesk transition-colors"
                style={{
                  background: active ? `rgba(${config.accentRgb}, 0.15)` : "transparent",
                  color: active ? config.accent : "#9CA3AF",
                  border: active
                    ? `1px solid rgba(${config.accentRgb}, 0.4)`
                    : "1px solid transparent",
                }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: config.accent }}
                />
                {config.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Card Preview */}
      <div className="mb-6 rounded-xl overflow-hidden shadow-2xl">
        <SharePNLCard ref={cardRef} trade={trade} hideAmount={hideAmount} theme={theme} />
      </div>

      {/* Options */}
      <div className="w-full max-w-[400px] mb-6">
        <label className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 cursor-pointer hover:bg-white/[0.07] transition-colors">
          <input
            type="checkbox"
            checked={hideAmount}
            onChange={(e) => setHideAmount(e.target.checked)}
            className="w-4 h-4 rounded border-gray-600 bg-white/10 text-lime-500 focus:ring-lime-500 focus:ring-offset-0"
          />
          <div>
            <p className="text-sm text-white font-space-grotesk font-medium">
              Hide dollar amounts
            </p>
            <p className="text-xs text-gray-500 font-space-grotesk">
              Only show percentage, hide margin and PNL value
            </p>
          </div>
        </label>
      </div>

      {/* Action Buttons */}
      <div className="w-full max-w-[400px] grid grid-cols-2 gap-3">
        <button
          onClick={handleDownload}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium text-sm font-space-grotesk text-[#090B09] disabled:opacity-50 transition-opacity"
          style={{
            background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
          }}
        >
          {isGenerating ? (
            <div className="w-4 h-4 border-2 border-[#090B09]/30 border-t-[#090B09] rounded-full animate-spin" />
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          )}
          Download
        </button>

        <button
          onClick={handleShare}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium text-sm font-space-grotesk text-white border border-white/20 hover:bg-white/5 disabled:opacity-50 transition-all"
        >
          {isGenerating ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          )}
          Share
        </button>
      </div>

      {/* Close Button */}
      <button
        onClick={onClose}
        className="mt-4 py-2 px-6 text-sm text-gray-400 font-space-grotesk hover:text-white transition-colors"
      >
        Close
      </button>
    </div>
  );
}
