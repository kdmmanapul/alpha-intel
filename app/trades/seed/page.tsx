"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import type { TradeFormData } from "@/lib/types/trade";

const TOKENS = ["BTC", "ETH", "SOL", "BNB", "XRP", "ADA", "DOGE", "AVAX", "DOT", "MATIC", "LINK", "UNI"];
const CALLERS = ["CryptoKing", "TraderJoe", "MoonShot", "DiamondHands", "WhaleAlert", "AlphaSeeker"];
const TRADE_TYPES = ["Long", "Short"] as const;
const LEVERAGES = [1, 2, 3, 5, 10, 20, 25, 50, 75, 100];
const REASONS = [
  "Strong support bounce",
  "Breakout above resistance",
  "RSI oversold reversal",
  "MACD bullish crossover",
  "Volume spike detected",
  "Trend continuation pattern",
  "Double bottom formation",
  "Head and shoulders breakdown",
  "Fibonacci retracement level",
  "Moving average convergence",
  "Bullish engulfing candle",
  "Bear flag breakdown",
  "Cup and handle pattern",
  "Golden cross signal",
  "Death cross warning",
];

function randomFromArray<T>(arr: readonly T[] | T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function generateTradeData(): TradeFormData {
  const token = randomFromArray(TOKENS);
  const typeOfTrade = randomFromArray(TRADE_TYPES);
  const leverage = randomFromArray(LEVERAGES);
  const caller = randomFromArray(CALLERS);
  const reasonForEntry = randomFromArray(REASONS);

  const daysAgo = Math.floor(Math.random() * 90);
  const timeOfTrade = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

  const entryPrice =
    token === "BTC"
      ? randomBetween(40000, 70000)
      : token === "ETH"
      ? randomBetween(2000, 4000)
      : token === "SOL"
      ? randomBetween(80, 200)
      : token === "BNB"
      ? randomBetween(300, 600)
      : randomBetween(0.5, 50);

  const startMoney = randomBetween(100, 5000);
  const amountCostMargin = randomBetween(50, startMoney * 0.5);

  const priceChangePercent = randomBetween(-0.15, 0.2);
  const exitPrice = entryPrice * (1 + priceChangePercent);

  return {
    reasonForEntry,
    token,
    timeOfTrade,
    amountCostMargin: Math.round(amountCostMargin * 100) / 100,
    typeOfTrade,
    entryPrice: Math.round(entryPrice * 100) / 100,
    exitPrice: Math.round(exitPrice * 100) / 100,
    leverage,
    startMoney: Math.round(startMoney * 100) / 100,
    caller,
  };
}

export default function SeedPage() {
  const router = useRouter();
  const { loading: authLoading, isAdmin } = useAuthContext();
  const [seeded, setSeeded] = useState(false);
  const [count, setCount] = useState(50);
  const [isSeeding, setIsSeeding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push("/trades");
    }
  }, [authLoading, isAdmin, router]);

  const handleSeed = async () => {
    setIsSeeding(true);
    setError(null);
    setProgress(0);

    try {
      for (let i = 0; i < count; i++) {
        const tradeData = generateTradeData();

        const response = await fetch("/api/trades", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(tradeData),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to create trade");
        }

        setProgress(Math.round(((i + 1) / count) * 100));
      }

      setSeeded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to seed trades");
    } finally {
      setIsSeeding(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-lime-400" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div
        className="rounded-xl p-8 max-w-md w-full text-center"
        style={{
          background: "rgba(255, 255, 255, 0.03)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <div className="mb-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-medium font-space-grotesk">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          Admin Only
        </div>

        <h1 className="text-2xl font-bold text-white font-space-grotesk mb-2">
          Seed Trade Data
        </h1>
        <p className="text-gray-400 font-space-grotesk mb-6">
          Generate sample trades for testing (stored in database)
        </p>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20">
            <p className="text-red-400 font-space-grotesk text-sm">{error}</p>
          </div>
        )}

        <div className="mb-6">
          <label className="block text-sm text-gray-400 font-space-grotesk mb-2">
            Number of trades
          </label>
          <input
            type="number"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            min={1}
            max={500}
            disabled={isSeeding}
            className="w-full px-4 py-2 rounded-lg text-white font-space-grotesk text-center focus:outline-none focus:ring-1 focus:ring-lime-500/50 disabled:opacity-50"
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          />
        </div>

        {isSeeding && (
          <div className="mb-6">
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${progress}%`,
                  background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
                }}
              />
            </div>
            <p className="text-sm text-gray-400 font-space-grotesk mt-2">
              Creating trades... {progress}%
            </p>
          </div>
        )}

        {seeded ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-lime-500/10 border border-lime-500/20">
              <p className="text-lime-400 font-space-grotesk font-medium">
                {count} trades seeded successfully!
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => router.push("/trades")}
                className="flex-1 py-3 rounded-lg text-sm font-medium font-space-grotesk text-[#090B09]"
                style={{
                  background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
                }}
              >
                View Trades
              </button>
              <button
                onClick={() => {
                  setSeeded(false);
                  setProgress(0);
                }}
                className="flex-1 py-3 rounded-lg text-sm font-medium font-space-grotesk text-gray-300 border border-white/10 hover:border-white/20 transition-colors"
              >
                Seed More
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              onClick={handleSeed}
              disabled={isSeeding}
              className="w-full py-3 rounded-lg text-sm font-medium font-space-grotesk text-[#090B09] disabled:opacity-50"
              style={{
                background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
              }}
            >
              {isSeeding ? "Seeding..." : `Generate ${count} Trades`}
            </button>
            <button
              onClick={() => router.push("/trades")}
              disabled={isSeeding}
              className="w-full py-3 rounded-lg text-sm font-medium font-space-grotesk text-gray-300 border border-white/10 hover:border-white/20 transition-colors disabled:opacity-50"
            >
              Back to Trades
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
