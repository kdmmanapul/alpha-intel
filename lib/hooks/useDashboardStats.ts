"use client";

import { useState, useEffect, useCallback } from "react";
import type {
  TimePeriod,
  DashboardStats,
  AnalyticsData,
} from "@/lib/types/dashboard";

interface UseDashboardStatsResult {
  stats: DashboardStats;
  analytics: AnalyticsData;
  isLoading: boolean;
  error: string | null;
  period: TimePeriod;
  setPeriod: (period: TimePeriod) => void;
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

export function useDashboardStats(initialPeriod: TimePeriod = '30d'): UseDashboardStatsResult {
  const [stats, setStats] = useState<DashboardStats>(DEFAULT_STATS);
  const [analytics, setAnalytics] = useState<AnalyticsData>(DEFAULT_ANALYTICS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setInternalPeriod] = useState<TimePeriod>(initialPeriod);

  const setPeriod = useCallback((newPeriod: TimePeriod) => {
    setIsLoading(true);
    setInternalPeriod(newPeriod);
  }, []);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [statsResponse, analyticsResponse] = await Promise.all([
        fetch(`/api/trades/stats?period=${period}`),
        fetch(`/api/trades/analytics?period=${period}`),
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

      setStats(statsData);
      setAnalytics(analyticsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch dashboard data");
    } finally {
      setIsLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    stats,
    analytics,
    isLoading,
    error,
    period,
    setPeriod,
    refresh: fetchData,
  };
}
