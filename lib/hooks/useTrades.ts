"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Trade, TradeFormData, TradeMetadata, TradeFilters, TradeStats } from "@/lib/types/trade";
import type { SortField, SortDirection } from "@/lib/hooks/useTradeFilters";
import { fetchAllTrades } from "@/lib/utils/tradeApi";

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface UseTradesParams {
  page?: number;
  limit?: number;
  sortField?: SortField;
  sortDirection?: SortDirection;
  filters?: TradeFilters;
  /** Trade timezone; date filters are whole days in this zone. */
  timezone?: string;
  /** false until the shared date range has loaded, to avoid a wasted fetch. */
  enabled?: boolean;
}

interface UseTradesResult {
  trades: Trade[];
  pagination: PaginationInfo;
  metadata: TradeMetadata;
  stats: TradeStats;
  isLoading: boolean;
  error: string | null;
  addTrade: (formData: TradeFormData) => Promise<Trade>;
  updateTrade: (id: string, updates: Partial<TradeFormData>) => Promise<Trade>;
  deleteTrade: (id: string) => Promise<void>;
  refreshTrades: () => void;
  refreshMetadata: () => void;
  refreshStats: () => void;
  /** Every trade matching the current filters and sort, across all pages (for export). */
  fetchAllMatching: () => Promise<{ trades: Trade[]; truncated: boolean }>;
}

const DEFAULT_PAGINATION: PaginationInfo = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

const DEFAULT_METADATA: TradeMetadata = {
  uniqueTokens: [],
  uniqueCallers: [],
};

const DEFAULT_STATS: TradeStats = {
  totalPNL: 0,
  totalTrades: 0,
  winningTrades: 0,
  losingTrades: 0,
  winRate: 0,
  avgPercentageChange: 0,
  avgLeverage: 0,
  bestTrade: null,
  worstTrade: null,
};

/** Filter parameters shared by the trade list and its summary stats. */
function buildFilterParams(params: UseTradesParams): URLSearchParams {
  const searchParams = new URLSearchParams();
  if (params.timezone) searchParams.set("tz", params.timezone);

  if (params.filters) {
    const f = params.filters;
    if (f.token) searchParams.set("token", f.token);
    if (f.caller) searchParams.set("caller", f.caller);
    if (f.typeOfTrade && f.typeOfTrade !== "All") searchParams.set("typeOfTrade", f.typeOfTrade);
    if (f.dateFrom) searchParams.set("dateFrom", f.dateFrom);
    if (f.dateTo) searchParams.set("dateTo", f.dateTo);
    if (f.minLeverage !== undefined) searchParams.set("minLeverage", f.minLeverage.toString());
    if (f.maxLeverage !== undefined) searchParams.set("maxLeverage", f.maxLeverage.toString());
    if (f.reasonForEntry) searchParams.set("reasonForEntry", f.reasonForEntry);
  }

  return searchParams;
}

function buildListQueryString(params: UseTradesParams): string {
  const searchParams = buildFilterParams(params);
  if (params.page) searchParams.set("page", params.page.toString());
  if (params.limit) searchParams.set("limit", params.limit.toString());
  if (params.sortField) searchParams.set("sortField", params.sortField);
  if (params.sortDirection) searchParams.set("sortDirection", params.sortDirection);
  return searchParams.toString();
}

export function useTrades(params: UseTradesParams = {}): UseTradesResult {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>(DEFAULT_PAGINATION);
  const [metadata, setMetadata] = useState<TradeMetadata>(DEFAULT_METADATA);
  const [stats, setStats] = useState<TradeStats>(DEFAULT_STATS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const enabled = params.enabled ?? true;
  const queryString = buildListQueryString(params);
  // The summary strip uses exactly the list's filters, so its totals always
  // describe the trades shown below it.
  const filterQueryString = buildFilterParams(params).toString();
  // Only the latest request may update the screen; a slower earlier response
  // (e.g. after switching ranges quickly) must not overwrite newer data.
  const latestTradesRequest = useRef(0);
  const latestStatsRequest = useRef(0);

  const fetchTrades = useCallback(async () => {
    const requestId = ++latestTradesRequest.current;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/trades?${queryString}`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to fetch trades");
      }

      const data = await response.json();
      if (requestId !== latestTradesRequest.current) return;
      setTrades(data.trades);
      setPagination(data.pagination);
    } catch (err) {
      if (requestId !== latestTradesRequest.current) return;
      setError(err instanceof Error ? err.message : "Failed to fetch trades");
    } finally {
      if (requestId === latestTradesRequest.current) setIsLoading(false);
    }
  }, [queryString]);

  const fetchMetadata = useCallback(async () => {
    try {
      const response = await fetch("/api/trades/metadata");
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to fetch metadata");
      }
      const data = await response.json();
      setMetadata(data);
    } catch (err) {
      console.error("Failed to fetch metadata:", err);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    const requestId = ++latestStatsRequest.current;
    try {
      const response = await fetch(`/api/trades/stats?${filterQueryString}`);
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to fetch stats");
      }
      const data = await response.json();
      if (requestId !== latestStatsRequest.current) return;
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  }, [filterQueryString]);

  const { sortField, sortDirection } = params;
  const fetchAllMatching = useCallback(
    () => fetchAllTrades(new URLSearchParams(filterQueryString), { sortField, sortDirection }),
    [filterQueryString, sortField, sortDirection],
  );

  useEffect(() => {
    if (enabled) fetchTrades();
  }, [fetchTrades, enabled]);

  useEffect(() => {
    if (enabled) fetchMetadata();
  }, [fetchMetadata, enabled]);

  useEffect(() => {
    if (enabled) fetchStats();
  }, [fetchStats, enabled]);

  const addTrade = useCallback(async (formData: TradeFormData): Promise<Trade> => {
    const response = await fetch("/api/trades", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to add trade");
    }

    const newTrade = await response.json();

    fetchTrades();
    fetchMetadata();
    fetchStats();

    return newTrade;
  }, [fetchTrades, fetchMetadata, fetchStats]);

  const updateTrade = useCallback(async (id: string, updates: Partial<TradeFormData>): Promise<Trade> => {
    const response = await fetch(`/api/trades/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to update trade");
    }

    const updatedTrade = await response.json();

    fetchTrades();
    fetchMetadata();
    fetchStats();

    return updatedTrade;
  }, [fetchTrades, fetchMetadata, fetchStats]);

  const deleteTrade = useCallback(async (id: string): Promise<void> => {
    const response = await fetch(`/api/trades/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to delete trade");
    }

    fetchTrades();
    fetchMetadata();
    fetchStats();
  }, [fetchTrades, fetchMetadata, fetchStats]);

  return {
    trades,
    pagination,
    metadata,
    stats,
    isLoading,
    error,
    addTrade,
    updateTrade,
    deleteTrade,
    refreshTrades: fetchTrades,
    refreshMetadata: fetchMetadata,
    refreshStats: fetchStats,
    fetchAllMatching,
  };
}
