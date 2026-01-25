"use client";

import { useState, useEffect, useCallback } from "react";
import type { Trade, TradeFormData, TradeMetadata, TradeFilters, TradeStats } from "@/lib/types/trade";
import type { SortField, SortDirection } from "@/lib/hooks/useTradeFilters";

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

function buildQueryString(params: UseTradesParams): string {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", params.page.toString());
  if (params.limit) searchParams.set("limit", params.limit.toString());
  if (params.sortField) searchParams.set("sortField", params.sortField);
  if (params.sortDirection) searchParams.set("sortDirection", params.sortDirection);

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

  return searchParams.toString();
}

export function useTrades(params: UseTradesParams = {}): UseTradesResult {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>(DEFAULT_PAGINATION);
  const [metadata, setMetadata] = useState<TradeMetadata>(DEFAULT_METADATA);
  const [stats, setStats] = useState<TradeStats>(DEFAULT_STATS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrades = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const queryString = buildQueryString(params);
      const response = await fetch(`/api/trades?${queryString}`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to fetch trades");
      }

      const data = await response.json();
      setTrades(data.trades);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch trades");
    } finally {
      setIsLoading(false);
    }
  }, [params.page, params.limit, params.sortField, params.sortDirection, JSON.stringify(params.filters)]);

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
    try {
      const response = await fetch("/api/trades/stats");
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to fetch stats");
      }
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  }, []);

  useEffect(() => {
    fetchTrades();
  }, [fetchTrades]);

  useEffect(() => {
    fetchMetadata();
    fetchStats();
  }, [fetchMetadata, fetchStats]);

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
  };
}
