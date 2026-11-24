"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { DashboardStats, AnalyticsData } from "@/lib/types/dashboard";

interface UseDashboardStatsResult {
  stats: DashboardStats;
  analytics: AnalyticsData;
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

const DEFAULT_STATS: DashboardStats = {
  totalPNL: 0,
  totalTrades: 0,
  winningTrades: 0,
  losingTrades: 0,
  winRate: 0,
  avgPercentageChange: 0,
  avgLeverage: 0,
  grossProfit: 0,
  grossLoss: 0,
  profitFactor: 0,
  avgWinPNL: 0,
  avgLossPNL: 0,
  largestWin: 0,
  largestLoss: 0,
  bestTrade: null,
  worstTrade: null,
};

const DEFAULT_ANALYTICS: AnalyticsData = {
  equityCurve: [],
  dayOfWeekStats: [],
  tokenStats: [],
  tradeTypeStats: {
    long: { type: 'Long', trades: 0, winRate: 0, totalPNL: 0, avgPNL: 0 },
    short: { type: 'Short', trades: 0, winRate: 0, totalPNL: 0, avgPNL: 0 },
  },
  callerStats: [],
};

/**
 * Dashboard stats and charts for one journal range.
 *
 * @param rangeQuery dateFrom/dateTo/tz query string from journalRangeSearchParams,
 *   the same parameters the Trades list sends, so both screens count the same trades.
 * @param enabled false until the stored range has loaded, to avoid a wasted fetch.
 */
export function useDashboardStats(rangeQuery: string, enabled = true): UseDashboardStatsResult {
  const [stats, setStats] = useState<DashboardStats>(DEFAULT_STATS);
  const [analytics, setAnalytics] = useState<AnalyticsData>(DEFAULT_ANALYTICS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Only the latest request may update the screen; a slower earlier one
  // (e.g. 7 Days, then quickly 30 Days) must not overwrite it.
  const latestRequest = useRef(0);

  const fetchData = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setIsLoading(true);
    setError(null);

    try {
      const [statsResponse, analyticsResponse] = await Promise.all([
        fetch(`/api/trades/stats?${rangeQuery}`),
        fetch(`/api/trades/analytics?${rangeQuery}`),
      ]);

      if (!statsResponse.ok) {
        const data = await statsResponse.json();
        throw new Error(data.error || "Failed to fetch stats");
      }

      if (!analyticsResponse.ok) {
        const data = await analyticsResponse.json();
        throw new Error(data.error || "Failed to fetch analytics");
      }

      const [statsData, analyticsData] = await Promise.all([
        statsResponse.json(),
        analyticsResponse.json(),
      ]);

      if (requestId !== latestRequest.current) return;
      setStats(statsData);
      setAnalytics(analyticsData);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setError(err instanceof Error ? err.message : "Failed to fetch dashboard data");
    } finally {
      if (requestId === latestRequest.current) setIsLoading(false);
    }
  }, [rangeQuery]);

  useEffect(() => {
    if (enabled) fetchData();
  }, [fetchData, enabled]);

  return {
    stats,
    analytics,
    isLoading,
    error,
    refresh: fetchData,
  };
}
