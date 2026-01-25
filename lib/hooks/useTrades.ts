"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Trade, TradeFormData } from '@/lib/types/trade';
import { createTradeFromFormData, updateTradeCalculations } from '@/lib/utils/tradeCalculations';

const STORAGE_KEY = 'alpha_intel_trades';

function loadTradesFromStorage(): Trade[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    return parsed;
  } catch {
    return [];
  }
}

function saveTradesToStorage(trades: Trade[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trades));
  } catch {
    // Storage quota exceeded or unavailable - fail silently
  }
}

interface UseTradesResult {
  trades: Trade[];
  isLoading: boolean;
  error: string | null;
  addTrade: (formData: TradeFormData) => Promise<Trade>;
  updateTrade: (id: string, updates: Partial<TradeFormData>) => Promise<Trade>;
  deleteTrade: (id: string) => Promise<void>;
  getTradeById: (id: string) => Trade | undefined;
  refreshTrades: () => void;
}

export function useTrades(): UseTradesResult {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTrades = useCallback(() => {
    setIsLoading(true);
    setError(null);

    try {
      const loadedTrades = loadTradesFromStorage();
      const sortedTrades = [...loadedTrades].sort(
        (a, b) => new Date(b.timeOfTrade).getTime() - new Date(a.timeOfTrade).getTime()
      );
      setTrades(sortedTrades);
    } catch {
      setError('Failed to load trades');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrades();
  }, [loadTrades]);

  const addTrade = useCallback(async (formData: TradeFormData): Promise<Trade> => {
    const newTrade = createTradeFromFormData(formData);

    setTrades((current) => {
      const updated = [newTrade, ...current];
      saveTradesToStorage(updated);
      return updated;
    });

    return newTrade;
  }, []);

  const updateTrade = useCallback(async (id: string, updates: Partial<TradeFormData>): Promise<Trade> => {
    const existingTrade = trades.find((t) => t.id === id);
    if (!existingTrade) {
      throw new Error('Trade not found');
    }

    const updatedTrade = updateTradeCalculations(existingTrade, updates);

    setTrades((current) => {
      const index = current.findIndex((t) => t.id === id);
      if (index === -1) return current;

      const updated = [
        ...current.slice(0, index),
        updatedTrade,
        ...current.slice(index + 1),
      ];

      saveTradesToStorage(updated);
      return updated;
    });

    return updatedTrade;
  }, [trades]);

  const deleteTrade = useCallback(async (id: string): Promise<void> => {
    setTrades((current) => {
      const updated = current.filter((t) => t.id !== id);
      saveTradesToStorage(updated);
      return updated;
    });
  }, []);

  const getTradeById = useCallback((id: string): Trade | undefined => {
    return trades.find((t) => t.id === id);
  }, [trades]);

  const refreshTrades = useCallback(() => {
    loadTrades();
  }, [loadTrades]);

  return {
    trades,
    isLoading,
    error,
    addTrade,
    updateTrade,
    deleteTrade,
    getTradeById,
    refreshTrades,
  };
}
