"use client";

import { useState, useMemo, useCallback } from 'react';
import type { Trade, TradeFilters } from '@/lib/types/trade';
import { isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';

const defaultFilters: TradeFilters = {
  dateFrom: undefined,
  dateTo: undefined,
  token: undefined,
  caller: undefined,
  typeOfTrade: 'All',
  status: 'All',
  reasonForEntry: undefined,
  minLeverage: undefined,
  maxLeverage: undefined,
};

interface UseTradeFiltersResult {
  filters: TradeFilters;
  setFilter: <K extends keyof TradeFilters>(key: K, value: TradeFilters[K]) => void;
  setFilters: (filters: Partial<TradeFilters>) => void;
  resetFilters: () => void;
  filteredTrades: Trade[];
  hasActiveFilters: boolean;
}

export function useTradeFilters(trades: Trade[]): UseTradeFiltersResult {
  const [filters, setFiltersState] = useState<TradeFilters>(defaultFilters);

  const setFilter = useCallback(<K extends keyof TradeFilters>(
    key: K,
    value: TradeFilters[K]
  ) => {
    setFiltersState((current) => ({
      ...current,
      [key]: value,
    }));
  }, []);

  const setFilters = useCallback((newFilters: Partial<TradeFilters>) => {
    setFiltersState((current) => ({
      ...current,
      ...newFilters,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(defaultFilters);
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.dateFrom !== undefined ||
      filters.dateTo !== undefined ||
      (filters.token !== undefined && filters.token !== '') ||
      (filters.caller !== undefined && filters.caller !== '') ||
      (filters.typeOfTrade !== undefined && filters.typeOfTrade !== 'All') ||
      (filters.status !== undefined && filters.status !== 'All') ||
      (filters.reasonForEntry !== undefined && filters.reasonForEntry !== '') ||
      filters.minLeverage !== undefined ||
      filters.maxLeverage !== undefined
    );
  }, [filters]);

  const filteredTrades = useMemo(() => {
    return trades.filter((trade) => {
      if (filters.dateFrom || filters.dateTo) {
        const tradeDate = parseISO(trade.timeOfTrade);
        const fromDate = filters.dateFrom ? startOfDay(parseISO(filters.dateFrom)) : null;
        const toDate = filters.dateTo ? endOfDay(parseISO(filters.dateTo)) : null;

        if (fromDate && toDate) {
          if (!isWithinInterval(tradeDate, { start: fromDate, end: toDate })) {
            return false;
          }
        } else if (fromDate && tradeDate < fromDate) {
          return false;
        } else if (toDate && tradeDate > toDate) {
          return false;
        }
      }

      if (filters.token && filters.token.trim() !== '') {
        if (trade.token !== filters.token) {
          return false;
        }
      }

      if (filters.caller && filters.caller.trim() !== '') {
        if (trade.caller !== filters.caller) {
          return false;
        }
      }

      if (filters.typeOfTrade && filters.typeOfTrade !== 'All') {
        if (trade.typeOfTrade !== filters.typeOfTrade) {
          return false;
        }
      }

      if (filters.status && filters.status !== 'All') {
        if (trade.status !== filters.status) {
          return false;
        }
      }

      if (filters.reasonForEntry && filters.reasonForEntry.trim() !== '') {
        if (!trade.reasonForEntry.toLowerCase().includes(filters.reasonForEntry.toLowerCase())) {
          return false;
        }
      }

      if (filters.minLeverage !== undefined) {
        if (trade.leverage < filters.minLeverage) {
          return false;
        }
      }

      if (filters.maxLeverage !== undefined) {
        if (trade.leverage > filters.maxLeverage) {
          return false;
        }
      }

      return true;
    });
  }, [trades, filters]);

  return {
    filters,
    setFilter,
    setFilters,
    resetFilters,
    filteredTrades,
    hasActiveFilters,
  };
}

export type SortField = 'timeOfTrade' | 'token' | 'totalPNL' | 'percentage' | 'leverage' | 'amountCostMargin';
export type SortDirection = 'asc' | 'desc';

interface UseTradeSortingResult {
  sortField: SortField;
  sortDirection: SortDirection;
  setSorting: (field: SortField) => void;
  sortedTrades: Trade[];
}

export function useTradeSorting(trades: Trade[]): UseTradeSortingResult {
  const [sortField, setSortField] = useState<SortField>('timeOfTrade');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const setSorting = useCallback((field: SortField) => {
    if (field === sortField) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  }, [sortField]);

  const sortedTrades = useMemo(() => {
    const sorted = [...trades].sort((a, b) => {
      let comparison = 0;

      switch (sortField) {
        case 'timeOfTrade':
          comparison = new Date(a.timeOfTrade).getTime() - new Date(b.timeOfTrade).getTime();
          break;
        case 'token':
          comparison = a.token.localeCompare(b.token);
          break;
        case 'totalPNL':
          comparison = (a.totalPNL ?? 0) - (b.totalPNL ?? 0);
          break;
        case 'percentage':
          comparison = (a.percentage ?? 0) - (b.percentage ?? 0);
          break;
        case 'leverage':
          comparison = a.leverage - b.leverage;
          break;
        case 'amountCostMargin':
          comparison = a.amountCostMargin - b.amountCostMargin;
          break;
        default:
          comparison = 0;
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [trades, sortField, sortDirection]);

  return {
    sortField,
    sortDirection,
    setSorting,
    sortedTrades,
  };
}
