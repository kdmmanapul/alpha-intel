"use client";

import { format, isToday } from "date-fns";
import type { CalendarMonth, CalendarDay } from "@/lib/hooks/useTradeCalendar";

interface TradeCalendarGridProps {
  calendarMonth: CalendarMonth;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onDayClick: (day: CalendarDay) => void;
  viewMode: "pnl" | "count";
}

const WEEKDAYS_FULL = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_SHORT = ["S", "M", "T", "W", "T", "F", "S"];

export default function TradeCalendarGrid({
  calendarMonth,
  onPreviousMonth,
  onNextMonth,
  onToday,
  onDayClick,
  viewMode,
}: TradeCalendarGridProps) {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onPreviousMonth}
          className="p-1.5 sm:p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <h2 className="text-base sm:text-lg font-semibold text-white font-space-grotesk">
            {calendarMonth.monthLabel} {calendarMonth.year}
          </h2>
          <button
            onClick={onToday}
            className="px-2 sm:px-3 py-1 rounded text-[10px] sm:text-xs font-medium text-gray-400 hover:text-white border border-white/10 hover:border-white/20 transition-colors font-space-grotesk"
          >
            Today
          </button>
        </div>

        <button
          onClick={onNextMonth}
          className="p-1.5 sm:p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS_FULL.map((day, i) => (
          <div
            key={day}
            className="text-center text-xs font-medium text-gray-500 font-space-grotesk py-2"
          >
            <span className="hidden sm:inline">{day}</span>
            <span className="sm:hidden">{WEEKDAYS_SHORT[i]}</span>
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarMonth.weeks.map((week) =>
          week.days.map((day) => (
            <CalendarDayCell
              key={day.dateString}
              day={day}
              onClick={() => onDayClick(day)}
              viewMode={viewMode}
            />
          ))
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-4 text-xs text-gray-500 font-space-grotesk">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-lime-400/60" />
          <span>Profit</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-red-400/60" />
          <span>Loss</span>
        </div>
      </div>
    </div>
  );
}

function CalendarDayCell({
  day,
  onClick,
  viewMode,
}: {
  day: CalendarDay;
  onClick: () => void;
  viewMode: "pnl" | "count";
}) {
  const isCurrentDay = isToday(day.date);
  const isCurrentMonth = day.isCurrentMonth;
  const hasTrades = day.tradeCount > 0;
  const isPositive = day.totalPNL > 0;
  const isNegative = day.totalPNL < 0;

  const ariaLabel = `${format(day.date, "MMMM d")}${
    hasTrades
      ? `, ${day.tradeCount} trade${day.tradeCount > 1 ? "s" : ""}, ${
          day.totalPNL >= 0 ? "profit" : "loss"
        } $${Math.abs(day.totalPNL).toFixed(0)}`
      : ", no trades"
  }`;

  return (
    <button
      onClick={onClick}
      disabled={!hasTrades}
      aria-label={ariaLabel}
      className={`
        relative min-h-[52px] sm:min-h-[72px] p-1.5 sm:p-2 rounded-lg text-sm font-space-grotesk transition-all
        flex flex-col items-center justify-start
        ${isCurrentMonth ? "text-gray-300" : "text-gray-600"}
        ${isCurrentDay ? "ring-2 ring-lime-500/50" : ""}
        ${hasTrades ? "cursor-pointer hover:bg-white/10" : "cursor-default"}
      `}
      style={{
        background: hasTrades
          ? isPositive
            ? "rgba(132, 204, 22, 0.15)"
            : isNegative
            ? "rgba(239, 68, 68, 0.15)"
            : "rgba(255, 255, 255, 0.05)"
          : "transparent",
      }}
    >
      <span className={`text-sm sm:text-base ${isCurrentDay ? "font-bold text-lime-400" : ""}`}>
        {format(day.date, "d")}
      </span>

      {hasTrades && (
        <div className="mt-auto w-full flex flex-col items-center">
          {viewMode === "pnl" ? (
            <span
              className={`text-[9px] sm:text-[10px] font-semibold whitespace-nowrap ${
                isPositive ? "text-lime-400" : isNegative ? "text-red-400" : "text-gray-400"
              }`}
            >
              {day.totalPNL >= 0 ? "+" : ""}
              {Math.abs(day.totalPNL) >= 1000
                ? `$${(day.totalPNL / 1000).toFixed(1)}k`
                : `$${day.totalPNL.toFixed(0)}`}
            </span>
          ) : (
            <div className="flex items-center gap-0.5">
              {Array.from({ length: Math.min(day.tradeCount, 3) }).map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full ${
                    isPositive ? "bg-lime-400" : isNegative ? "bg-red-400" : "bg-gray-400"
                  }`}
                />
              ))}
              {day.tradeCount > 3 && (
                <span className="text-[9px] text-gray-400 ml-0.5">
                  +{day.tradeCount - 3}
                </span>
              )}
            </div>
          )}

          {/* Trade notes below the PnL */}
          {day.notesSummary && (
            <span
              className="hidden sm:block mt-0.5 w-full px-0.5 text-[8px] leading-tight text-gray-400 font-space-grotesk truncate text-center"
              title={day.notesSummary}
            >
              {day.notesSummary}
            </span>
          )}
        </div>
      )}
    </button>
  );
}
