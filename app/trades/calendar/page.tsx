"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import AddTradeModal from "@/app/components/modal/AddTradeModal";
import {
  TradeCalendarGrid,
  CalendarDaySheet,
  CalendarSkeleton,
} from "@/app/components/trades";
import { useTrades } from "@/lib/hooks/useTrades";
import { useTradeCalendar, type CalendarDay } from "@/lib/hooks/useTradeCalendar";
import type { Trade, TradeFormData } from "@/lib/types/trade";

type ViewMode = "pnl" | "count";

export default function CalendarPage() {
  const router = useRouter();
  const { loading: authLoading, hasCoursesAccess } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const { trades, isLoading, addTrade } = useTrades();

  useEffect(() => {
    if (!authLoading && !hasCoursesAccess) {
      router.push("/no-access");
    }
  }, [authLoading, hasCoursesAccess, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen px-4 lg:px-6 py-6">
        <CalendarSkeleton />
      </div>
    );
  }

  if (!hasCoursesAccess) {
    return null;
  }
  const {
    currentDate,
    calendarMonth,
    goToPreviousMonth,
    goToNextMonth,
    goToToday,
  } = useTradeCalendar(trades);

  const [viewMode, setViewMode] = useState<ViewMode>("pnl");
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);
  const [isDaySheetOpen, setIsDaySheetOpen] = useState(false);

  const handleDayClick = useCallback((day: CalendarDay) => {
    if (day.tradeCount > 0) {
      setSelectedDay(day);
      setIsDaySheetOpen(true);
    }
  }, []);

  const handleAddTrade = useCallback(() => {
    openModal({
      component: (
        <AddTradeModal
          onClose={closeModal}
          onSubmit={async (data) => {
            await addTrade(data as TradeFormData);
            return {} as Trade;
          }}
        />
      ),
      maxWidth: "700px",
    });
  }, [openModal, closeModal, addTrade]);

  if (isLoading) {
    return (
      <div className="min-h-screen px-4 lg:px-6 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-white/10 rounded" />
          <CalendarSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 lg:px-6 py-6 pb-24 lg:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white font-space-grotesk">Calendar</h1>
          <p className="text-sm text-gray-400 font-space-grotesk mt-1">
            View your trades by day
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div
            className="flex rounded-lg p-1"
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <button
              onClick={() => setViewMode("pnl")}
              className={`px-3 py-1.5 rounded text-sm font-medium font-space-grotesk transition-colors ${
                viewMode === "pnl"
                  ? "bg-lime-500/20 text-lime-400"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              PNL
            </button>
            <button
              onClick={() => setViewMode("count")}
              className={`px-3 py-1.5 rounded text-sm font-medium font-space-grotesk transition-colors ${
                viewMode === "count"
                  ? "bg-lime-500/20 text-lime-400"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Count
            </button>
          </div>

          {/* Add Trade Button */}
          <button
            onClick={handleAddTrade}
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-[#090B09]"
            style={{
              background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Trade
          </button>
        </div>
      </div>

      {/* Calendar */}
      {trades.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
            style={{
              background: "rgba(132, 204, 22, 0.1)",
              border: "1px solid rgba(132, 204, 22, 0.2)",
            }}
          >
            <svg
              className="w-10 h-10 text-lime-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-white font-space-grotesk mb-2">
            No Trades Yet
          </h2>
          <p className="text-gray-400 font-space-grotesk text-center mb-6 max-w-sm">
            Start logging your trades to see them on the calendar.
          </p>
          <button
            onClick={handleAddTrade}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold font-space-grotesk text-[#090B09]"
            style={{
              background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Log Your First Trade
          </button>
        </div>
      ) : (
        <TradeCalendarGrid
          calendarMonth={calendarMonth}
          currentDate={currentDate}
          onPreviousMonth={goToPreviousMonth}
          onNextMonth={goToNextMonth}
          onToday={goToToday}
          onDayClick={handleDayClick}
          viewMode={viewMode}
        />
      )}

      {/* Day Sheet */}
      <CalendarDaySheet
        isOpen={isDaySheetOpen}
        onClose={() => setIsDaySheetOpen(false)}
        day={selectedDay}
      />

      {/* Mobile Sticky Add Button */}
      <div className="fixed bottom-20 left-0 right-0 px-4 sm:hidden z-30">
        <button
          onClick={handleAddTrade}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold font-space-grotesk text-[#090B09] shadow-lg"
          style={{
            background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
            boxShadow: "0 8px 32px rgba(162, 254, 0, 0.3)",
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Trade
        </button>
      </div>
    </div>
  );
}
