"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Trade, TradeFormData, TradeMetadata } from '@/lib/types/trade';
import { createTradeFromFormData, updateTradeCalculations } from '@/lib/utils/tradeCalculations';

const STORAGE_KEY = 'alpha_intel_trades';
const METADATA_STORAGE_KEY = 'alpha-intel-trade-metadata';

const DEFAULT_METADATA: TradeMetadata = {
  uniqueTokens: [],
  uniqueCallers: [],
};

function computeMetadata(trades: Trade[]): TradeMetadata {
  const uniqueTokens = [...new Set(trades.map((t) => t.token).filter(Boolean))].sort();
  const uniqueCallers = [...new Set(trades.map((t) => t.caller).filter(Boolean))].sort();
  return { uniqueTokens, uniqueCallers };
}

function loadMetadataFromStorage(): TradeMetadata {
  if (typeof window === 'undefined') return DEFAULT_METADATA;

  try {
    const stored = localStorage.getItem(METADATA_STORAGE_KEY);
    if (!stored) return DEFAULT_METADATA;

    const parsed = JSON.parse(stored);
    return {
      uniqueTokens: Array.isArray(parsed.uniqueTokens) ? parsed.uniqueTokens : [],
      uniqueCallers: Array.isArray(parsed.uniqueCallers) ? parsed.uniqueCallers : [],
    };
  } catch {
    return DEFAULT_METADATA;
  }
}

function saveMetadataToStorage(metadata: TradeMetadata): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(METADATA_STORAGE_KEY, JSON.stringify(metadata));
  } catch {
    // Storage quota exceeded or unavailable - fail silently
  }
}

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
  metadata: TradeMetadata;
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
  const [metadata, setMetadata] = useState<TradeMetadata>(DEFAULT_METADATA);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const updateMetadata = useCallback((updatedTrades: Trade[]) => {
    const newMetadata = computeMetadata(updatedTrades);
    setMetadata(newMetadata);
    saveMetadataToStorage(newMetadata);
  }, []);

  const loadTrades = useCallback(() => {
    setIsLoading(true);
    setError(null);

    try {
      const loadedTrades = loadTradesFromStorage();
      const sortedTrades = [...loadedTrades].sort(
        (a, b) => new Date(b.timeOfTrade).getTime() - new Date(a.timeOfTrade).getTime()
      );
      setTrades(sortedTrades);

      const storedMetadata = loadMetadataFromStorage();
      if (storedMetadata.uniqueTokens.length === 0 && storedMetadata.uniqueCallers.length === 0 && sortedTrades.length > 0) {
        updateMetadata(sortedTrades);
      } else {
        setMetadata(storedMetadata);
      }
    } catch {
      setError('Failed to load trades');
    } finally {
      setIsLoading(false);
    }
  }, [updateMetadata]);

  useEffect(() => {
    loadTrades();
  }, [loadTrades]);

  const addTrade = useCallback(async (formData: TradeFormData): Promise<Trade> => {
    const newTrade = createTradeFromFormData(formData);

    setTrades((current) => {
      const updated = [newTrade, ...current];
      saveTradesToStorage(updated);
      updateMetadata(updated);
      return updated;
    });

    return newTrade;
  }, [updateMetadata]);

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
      updateMetadata(updated);
      return updated;
    });

    return updatedTrade;
  }, [trades, updateMetadata]);

  const deleteTrade = useCallback(async (id: string): Promise<void> => {
    setTrades((current) => {
      const updated = current.filter((t) => t.id !== id);
      saveTradesToStorage(updated);
      updateMetadata(updated);
      return updated;
    });
  }, [updateMetadata]);

  const getTradeById = useCallback((id: string): Trade | undefined => {
    return trades.find((t) => t.id === id);
  }, [trades]);

  const refreshTrades = useCallback(() => {
    loadTrades();
  }, [loadTrades]);

  return {
    trades,
    metadata,
    isLoading,
    error,
    addTrade,
    updateTrade,
    deleteTrade,
    getTradeById,
    refreshTrades,
  };
}
