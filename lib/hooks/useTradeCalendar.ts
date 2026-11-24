"use client";

import { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import type { Trade } from '@/lib/types/trade';
import { useTradeTimezone } from '@/lib/hooks/useTradeTimezone';
import { dayKeyInTimezone, getTradeTimezone } from '@/lib/utils/timezone';
import { todayInTimezone } from '@/lib/utils/journalRange';
import { fetchAllTrades, hasAnyTrades as fetchHasAnyTrades } from '@/lib/utils/tradeApi';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  addMonths,
  subMonths,
  isSameMonth,
} from 'date-fns';

export interface CalendarDay {
  date: Date;
  dateString: string;
  isCurrentMonth: boolean;
  trades: Trade[];
  totalPNL: number;
  tradeCount: number;
  notesSummary: string;
}

export interface CalendarWeek {
  days: CalendarDay[];
}

export interface CalendarMonth {
  weeks: CalendarWeek[];
  monthLabel: string;
  year: number;
  month: number;
}

interface UseTradeCalendarResult {
  calendarMonth: CalendarMonth;
  goToPreviousMonth: () => void;
  goToNextMonth: () => void;
  goToToday: () => void;
  setMonth: (date: Date) => void;
  getTradesForDay: (date: Date) => Trade[];
  getDayPNL: (date: Date) => number;
  /** True until the first month has loaded. */
  isLoading: boolean;
  /** True while a month is (re)loading after the first load. */
  isFetching: boolean;
  error: string | null;
  /** null until known; false shows the "log your first trade" state. */
  hasAnyTrades: boolean | null;
  /** True if the visible month holds more trades than the loader's cap. */
  monthTruncated: boolean;
  refresh: () => void;
}

/** A local Date for the calendar grid that represents `dayKey` ("yyyy-MM-dd"). */
function localDateFromDayKey(dayKey: string): Date {
  const [year, month, day] = dayKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * The trade calendar. Loads every trade in the visible grid (the month plus the
 * leading and trailing days of its first and last weeks), grouped by day in the
 * member's trade timezone. Earlier versions reused the paginated list and only
 * ever saw the 10 most recent trades.
 */
export function useTradeCalendar({ enabled = true }: { enabled?: boolean } = {}): UseTradeCalendarResult {
  const { timezone } = useTradeTimezone();
  const [currentDate, setCurrentDate] = useState(() =>
    localDateFromDayKey(todayInTimezone(getTradeTimezone())),
  );
  const [trades, setTrades] = useState<Trade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [anyTrades, setAnyTrades] = useState<boolean | null>(null);
  const [monthTruncated, setMonthTruncated] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const latestRequest = useRef(0);

  const grid = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const start = startOfWeek(monthStart, { weekStartsOn: 0 });
    const end = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return { start, end, from: format(start, 'yyyy-MM-dd'), to: format(end, 'yyyy-MM-dd') };
  }, [currentDate]);

  useEffect(() => {
    if (!enabled) return;
    const requestId = ++latestRequest.current;
    setIsFetching(true);
    setError(null);

    const params = new URLSearchParams({ dateFrom: grid.from, dateTo: grid.to, tz: timezone });
    Promise.all([fetchAllTrades(params, { sortDirection: 'asc' }), fetchHasAnyTrades()])
      .then(([result, any]) => {
        if (requestId !== latestRequest.current) return;
        setTrades(result.trades);
        setMonthTruncated(result.truncated);
        setAnyTrades(any);
      })
      .catch((err: unknown) => {
        if (requestId !== latestRequest.current) return;
        setError(err instanceof Error ? err.message : 'Failed to load trades');
      })
      .finally(() => {
        if (requestId !== latestRequest.current) return;
        setIsFetching(false);
        setIsLoading(false);
      });
  }, [enabled, grid.from, grid.to, timezone, reloadToken]);

  const tradesByDay = useMemo(() => {
    const map = new Map<string, Trade[]>();

    trades.forEach((trade) => {
      const dayKey = dayKeyInTimezone(trade.timeOfTrade, timezone);

      const existing = map.get(dayKey) ?? [];
      map.set(dayKey, [...existing, trade]);
    });

    return map;
  }, [trades, timezone]);

  const calendarMonth = useMemo((): CalendarMonth => {
    const allDays = eachDayOfInterval({ start: grid.start, end: grid.end });

    const calendarDays: CalendarDay[] = allDays.map((date) => {
      const dateString = format(date, 'yyyy-MM-dd');
      const dayTrades = tradesByDay.get(dateString) ?? [];
      const totalPNL = dayTrades.reduce((sum, t) => sum + t.totalPNL, 0);
      const notesSummary = dayTrades
        .map((t) => t.reasonForEntry?.trim())
        .filter((note): note is string => Boolean(note))
        .join(' • ');

      return {
        date,
        dateString,
        isCurrentMonth: isSameMonth(date, currentDate),
        trades: dayTrades,
        totalPNL,
        tradeCount: dayTrades.length,
        notesSummary,
      };
    });

    const weeks: CalendarWeek[] = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
      weeks.push({
        days: calendarDays.slice(i, i + 7),
      });
    }

    return {
      weeks,
      monthLabel: format(currentDate, 'MMMM'),
      year: currentDate.getFullYear(),
      month: currentDate.getMonth(),
    };
  }, [currentDate, grid, tradesByDay]);

  const goToPreviousMonth = useCallback(() => {
    setCurrentDate((current) => subMonths(current, 1));
  }, []);

  const goToNextMonth = useCallback(() => {
    setCurrentDate((current) => addMonths(current, 1));
  }, []);

  const goToToday = useCallback(() => {
    setCurrentDate(localDateFromDayKey(todayInTimezone(timezone)));
  }, [timezone]);

  const setMonth = useCallback((date: Date) => {
    setCurrentDate(date);
  }, []);

  const getTradesForDay = useCallback((date: Date): Trade[] => {
    const dayKey = format(date, 'yyyy-MM-dd');
    return tradesByDay.get(dayKey) ?? [];
  }, [tradesByDay]);

  const getDayPNL = useCallback((date: Date): number => {
    const dayTrades = getTradesForDay(date);
    return dayTrades.reduce((sum, t) => sum + t.totalPNL, 0);
  }, [getTradesForDay]);

  const refresh = useCallback(() => setReloadToken((token) => token + 1), []);

  return {
    calendarMonth,
    goToPreviousMonth,
    goToNextMonth,
    goToToday,
    setMonth,
    getTradesForDay,
    getDayPNL,
    isLoading,
    isFetching,
    error,
    hasAnyTrades: anyTrades,
    monthTruncated,
    refresh,
  };
}
