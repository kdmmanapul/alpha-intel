"use client";

import { useState, useCallback } from "react";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import AddTradeModal from "@/app/components/modal/AddTradeModal";
import AccessRestrictionBanner from "@/app/components/ui/AccessRestrictionBanner";

const DISCORD_INVITE_URL = "https://discord.com/invite/alphaintel";

import {
  TradeCalendarGrid,
  CalendarDaySheet,
  CalendarSkeleton,
} from "@/app/components/trades";
import { useTradeCalendar, type CalendarDay } from "@/lib/hooks/useTradeCalendar";
import { createTrade, formInputToTradeData } from "@/lib/utils/tradeApi";
import { createClient } from "@/lib/supabase/client";
import { launchOAuth } from "@/lib/auth/oauth";
import type { Trade } from "@/lib/types/trade";

type ViewMode = "pnl" | "count";

export default function CalendarPage() {
  const { loading: authLoading, hasCoursesAccess, user } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const supabase = createClient();

  // Check if user has Discord connected
  const hasDiscordConnected = user?.identities?.some(
    (identity) => identity.provider === "discord"
  ) ?? false;

  const {
    calendarMonth,
    goToPreviousMonth,
    goToNextMonth,
    goToToday,
    isLoading,
    isFetching,
    error: calendarError,
    hasAnyTrades,
    monthTruncated,
    refresh,
  } = useTradeCalendar({ enabled: !!user && hasCoursesAccess });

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
            await createTrade(formInputToTradeData(data));
            refresh();
            return {} as Trade;
          }}
        />
      ),
      maxWidth: "700px",
    });
  }, [openModal, closeModal, refresh]);

  const handleConnectDiscord = async () => {
    if (!supabase) return;

    await launchOAuth({ supabase, provider: "discord", next: "/trades/calendar" });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen px-4 lg:px-6 py-6">
        <CalendarSkeleton />
      </div>
    );
  }

  if (!user) {
    return (
      <AccessRestrictionBanner
        title="Login Required"
        message="Please log in to access the Calendar. You'll need a verified account to view your trade history."
        actionLabel="Connect with Discord"
        onAction={handleConnectDiscord}
      />
    );
  }

  if (!hasCoursesAccess) {
    return (
      <AccessRestrictionBanner
        title="Account Verification Required"
        message={
          hasDiscordConnected
            ? "Your Discord account is connected but you don't have the required MEXC Verified role yet. Please contact the admins in our Discord server to get verified."
            : "The Calendar is only available to verified users. Please connect your Discord account and ensure you have the MEXC Verified role in our Discord server."
        }
        actionLabel={hasDiscordConnected ? "Contact Admins on Discord" : "Connect Discord Account"}
        onAction={hasDiscordConnected ? undefined : handleConnectDiscord}
        actionHref={hasDiscordConnected ? DISCORD_INVITE_URL : undefined}
        showSyncHelp={hasDiscordConnected}
      />
    );
  }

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

      {calendarError && (
        <div className="mb-4 rounded-lg border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300 font-space-grotesk">
          {calendarError}{" "}
          <button type="button" onClick={refresh} className="underline hover:text-red-200">
            Try again
          </button>
        </div>
      )}
      {monthTruncated && (
        <p className="mb-4 text-xs text-amber-400 font-space-grotesk">
          This month has more trades than the calendar can show at once; some days may be incomplete.
        </p>
      )}

      {/* Calendar */}
      {hasAnyTrades === false ? (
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
        <div
          aria-busy={isFetching}
          className={`transition-opacity ${isFetching ? "opacity-60" : "opacity-100"}`}
        >
          <TradeCalendarGrid
            calendarMonth={calendarMonth}
            onPreviousMonth={goToPreviousMonth}
            onNextMonth={goToNextMonth}
            onToday={goToToday}
            onDayClick={handleDayClick}
            viewMode={viewMode}
          />
        </div>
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
