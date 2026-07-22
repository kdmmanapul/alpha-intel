"use client";

import { useMemo, useState, useCallback } from 'react';
import type { Trade } from '@/lib/types/trade';
import { useTradeTimezone } from '@/lib/hooks/useTradeTimezone';
import { dayKeyInTimezone } from '@/lib/utils/timezone';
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
  currentDate: Date;
  calendarMonth: CalendarMonth;
  goToPreviousMonth: () => void;
  goToNextMonth: () => void;
  goToToday: () => void;
  setMonth: (date: Date) => void;
  getTradesForDay: (date: Date) => Trade[];
  getDayPNL: (date: Date) => number;
}

export function useTradeCalendar(trades: Trade[]): UseTradeCalendarResult {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const { timezone } = useTradeTimezone();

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
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const allDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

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
  }, [currentDate, tradesByDay]);

  const goToPreviousMonth = useCallback(() => {
    setCurrentDate((current) => subMonths(current, 1));
  }, []);

  const goToNextMonth = useCallback(() => {
    setCurrentDate((current) => addMonths(current, 1));
  }, []);

  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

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

  return {
    currentDate,
    calendarMonth,
    goToPreviousMonth,
    goToNextMonth,
    goToToday,
    setMonth,
    getTradesForDay,
    getDayPNL,
  };
}
