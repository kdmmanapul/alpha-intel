"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import AccessRestrictionBanner from "@/app/components/ui/AccessRestrictionBanner";
import { createClient } from "@/lib/supabase/client";
import { launchOAuth } from "@/lib/auth/oauth";
import { useModal } from "@/app/components/modal/ModalProvider";
import AddTradeModal from "@/app/components/modal/AddTradeModal";
import DeleteConfirmModal from "@/app/components/modal/DeleteConfirmModal";
import SharePNLModal from "@/app/components/modal/SharePNLModal";
import Pagination from "@/app/components/home/Pagination";
import {
  TradeTable,
  TradeCard,
  TradeSummaryStrip,
  TradeFilters,
  TradeFilterSheet,
  TradeTableSkeleton,
  TradeCardListSkeleton,
  TradeSummaryStripSkeleton,
  BasicJournal,
  JournalRangeFilter,
} from "@/app/components/trades";
import { useTrades } from "@/lib/hooks/useTrades";
import { useJournalRange } from "@/lib/hooks/useJournalRange";
import { exportTradesToCSV } from "@/lib/utils/csvExport";
import { TRADES_PER_PAGE } from "@/lib/constants/filterOptions";
import type { Trade, TradeFilters as TradeFiltersType } from "@/lib/types/trade";
import { formInputToTradeData } from "@/lib/utils/tradeApi";
import type { SortField, SortDirection } from "@/lib/hooks/useTradeFilters";

const DISCORD_INVITE_URL = "https://discord.com/invite/alphaintel";
const JOURNAL_MODE_KEY = "alpha-intel:journal-mode";

type JournalMode = "pro" | "basic";

const defaultFilters: TradeFiltersType = {
  dateFrom: undefined,
  dateTo: undefined,
  token: undefined,
  caller: undefined,
  typeOfTrade: "All",
  reasonForEntry: undefined,
  minLeverage: undefined,
  maxLeverage: undefined,
};

export default function TradesPage() {
  const { loading: authLoading, hasCoursesAccess, user } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const supabase = createClient();

  // Check if user has Discord connected
  const hasDiscordConnected = user?.identities?.some(
    (identity) => identity.provider === "discord"
  ) ?? false;

  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>("timeOfTrade");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [filters, setFilters] = useState<TradeFiltersType>(defaultFilters);
  const [journalMode, setJournalMode] = useState<JournalMode>("pro");
  // Date range shared with the Dashboard; the filters below only hold the rest.
  const { range, setRange, resolved, timezone, ready: rangeReady } = useJournalRange();
  const queryFilters = useMemo<TradeFiltersType>(
    () => ({
      ...filters,
      dateFrom: resolved.from ?? undefined,
      dateTo: resolved.to ?? undefined,
    }),
    [filters, resolved],
  );

  useEffect(() => {
    const stored = window.localStorage.getItem(JOURNAL_MODE_KEY);
    if (stored === "basic" || stored === "pro") {
      setJournalMode(stored);
    }
  }, []);

  const handleModeChange = useCallback((mode: JournalMode) => {
    setJournalMode(mode);
    window.localStorage.setItem(JOURNAL_MODE_KEY, mode);
  }, []);

  const {
    trades,
    pagination,
    metadata,
    stats,
    isLoading,
    addTrade,
    updateTrade,
    deleteTrade,
    refreshMetadata,
    fetchAllMatching,
  } = useTrades({
    page: currentPage,
    limit: TRADES_PER_PAGE,
    sortField,
    sortDirection,
    filters: queryFilters,
    timezone,
    enabled: rangeReady && !!user && hasCoursesAccess,
  });

  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [deleteConfirmTrade, setDeleteConfirmTrade] = useState<Trade | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (filters.token && !metadata.uniqueTokens.includes(filters.token)) {
      setFilters((prev) => ({ ...prev, token: undefined }));
    }
    if (filters.caller && !metadata.uniqueCallers.includes(filters.caller)) {
      setFilters((prev) => ({ ...prev, caller: undefined }));
    }
  }, [metadata.uniqueTokens, metadata.uniqueCallers, filters.token, filters.caller]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, resolved, sortField, sortDirection]);

  // The date range has its own control (shared with the Dashboard), so it is
  // not counted as one of these filters.
  const hasActiveFilters = useMemo(() => {
    return (
      (filters.token !== undefined && filters.token !== "") ||
      (filters.caller !== undefined && filters.caller !== "") ||
      (filters.typeOfTrade !== undefined && filters.typeOfTrade !== "All") ||
      (filters.reasonForEntry !== undefined && filters.reasonForEntry !== "") ||
      filters.minLeverage !== undefined ||
      filters.maxLeverage !== undefined
    );
  }, [filters]);

  const handleFilterChange = useCallback(<K extends keyof TradeFiltersType>(
    key: K,
    value: TradeFiltersType[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const handleSort = useCallback((field: SortField) => {
    if (field === sortField) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  }, [sortField]);

  const pageNumbers = useMemo(() => {
    const pages: (number | string)[] = [];
    const totalPages = pagination.totalPages;

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 3; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 2; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  }, [currentPage, pagination.totalPages]);

  const handleAddTrade = useCallback(() => {
    openModal({
      component: (
        <AddTradeModal
          onClose={closeModal}
          onSubmit={async (data) => {
            const tradeData = formInputToTradeData(data);
            await addTrade(tradeData);
            refreshMetadata();
            return {} as Trade;
          }}
        />
      ),
      maxWidth: "700px",
    });
  }, [openModal, closeModal, addTrade, refreshMetadata]);

  const handleEditTrade = useCallback(
    (trade: Trade) => {
      openModal({
        component: (
          <AddTradeModal
            onClose={closeModal}
            onSubmit={async (data) => {
              const tradeData = formInputToTradeData(data);
              await updateTrade(trade.id, tradeData);
              refreshMetadata();
              return {} as Trade;
            }}
            initialData={trade}
            isEditing
          />
        ),
        maxWidth: "700px",
      });
    },
    [openModal, closeModal, updateTrade, refreshMetadata]
  );

  // Closing an open trade = opening the editor so the user types the exit price.
  const handleCloseTrade = useCallback(
    (trade: Trade) => {
      openModal({
        component: (
          <AddTradeModal
            onClose={closeModal}
            onSubmit={async (data) => {
              const tradeData = formInputToTradeData(data);
              await updateTrade(trade.id, tradeData);
              refreshMetadata();
              return {} as Trade;
            }}
            initialData={trade}
            isEditing
          />
        ),
        maxWidth: "700px",
      });
    },
    [openModal, closeModal, updateTrade, refreshMetadata]
  );

  const handleDeleteTrade = useCallback((trade: Trade) => {
    setDeleteConfirmTrade(trade);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (deleteConfirmTrade) {
      setIsDeleting(true);
      await deleteTrade(deleteConfirmTrade.id);
      setIsDeleting(false);
      setDeleteConfirmTrade(null);
    }
  }, [deleteConfirmTrade, deleteTrade]);

  const [isExporting, setIsExporting] = useState(false);
  // Exports every trade matching the current range and filters, not just the
  // page on screen.
  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      const { trades: allTrades, truncated } = await fetchAllMatching();
      await exportTradesToCSV(allTrades, { timezone });
      if (truncated) {
        alert(`Exported the first ${allTrades.length.toLocaleString()} trades. Choose a shorter date range to export the rest.`);
      }
    } catch (error) {
      console.error("Failed to export trades:", error);
      alert("Unable to export trades. Please try again.");
    } finally {
      setIsExporting(false);
    }
  }, [fetchAllMatching, timezone]);

  const handleShareTrade = useCallback(
    (trade: Trade) => {
      openModal({
        component: <SharePNLModal trade={trade} onClose={closeModal} />,
        maxWidth: "fit-content",
      });
    },
    [openModal, closeModal]
  );

  const handleConnectDiscord = async () => {
    if (!supabase) return;

    await launchOAuth({ supabase, provider: "discord", next: "/trades" });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen px-4 lg:px-6 py-6">
        <TradeSummaryStripSkeleton />
        <div className="mt-6">
          <TradeTableSkeleton />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AccessRestrictionBanner
        title="Login Required"
        message="Please log in to access Trade Logs. You'll need a verified account to track your trades."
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
            : "Trade Logs is only available to verified users. Please connect your Discord account and ensure you have the MEXC Verified role in our Discord server."
        }
        actionLabel={hasDiscordConnected ? "Contact Admins on Discord" : "Connect Discord Account"}
        onAction={hasDiscordConnected ? undefined : handleConnectDiscord}
        actionHref={hasDiscordConnected ? DISCORD_INVITE_URL : undefined}
        showSyncHelp={hasDiscordConnected}
      />
    );
  }

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <div className="px-4 lg:px-6 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white font-space-grotesk">
              Trade Logs
            </h1>
            <p className="text-sm text-gray-400 font-space-grotesk mt-1">
              Track and analyze your trading performance
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Journal Mode Toggle */}
            <div
              className="flex rounded-lg p-1"
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <button
                onClick={() => handleModeChange("pro")}
                className={`px-3 py-1.5 rounded text-sm font-medium font-space-grotesk transition-colors ${
                  journalMode === "pro"
                    ? "bg-lime-500/20 text-lime-400"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Pro
              </button>
              <button
                onClick={() => handleModeChange("basic")}
                className={`px-3 py-1.5 rounded text-sm font-medium font-space-grotesk transition-colors ${
                  journalMode === "basic"
                    ? "bg-lime-500/20 text-lime-400"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Basic
              </button>
            </div>

            {/* Export Button */}
            <button
              onClick={handleExport}
              disabled={journalMode === "basic" || pagination.total === 0 || isExporting}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-gray-300 border border-white/10 hover:border-white/20 hover:bg-white/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {isExporting ? "Exporting…" : "Export CSV"}
            </button>

            {/* Mobile Filter Button */}
            <button
              onClick={() => setIsFilterSheetOpen(true)}
              className={`${
                journalMode === "basic" ? "hidden" : "lg:hidden flex"
              } items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-gray-300 border border-white/10 hover:border-white/20 transition-colors`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              Filters
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-lime-400" />
              )}
            </button>

            {/* Add Trade Button - Desktop */}
            <button
              onClick={handleAddTrade}
              className={`${
                journalMode === "basic" ? "hidden" : "hidden sm:flex"
              } items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-[#090B09]`}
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

        {journalMode === "basic" ? (
          <BasicJournal />
        ) : (
          <>
        {/* Date range - shared with the Dashboard */}
        <div className="mb-4">
          <JournalRangeFilter
            range={range}
            resolved={resolved}
            timezone={timezone}
            onChange={setRange}
          />
        </div>

        {/* Summary Strip */}
        {isLoading ? (
          <TradeSummaryStripSkeleton />
        ) : (
          <TradeSummaryStrip stats={stats} />
        )}

        {/* Desktop Filters */}
        <div className="hidden lg:block mt-6">
          <TradeFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
            uniqueTokens={metadata.uniqueTokens}
            uniqueCallers={metadata.uniqueCallers}
          />
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mt-6 mb-4">
          <p className="text-sm text-gray-400 font-space-grotesk">
            Showing {trades.length} of {pagination.total} trades
          </p>
        </div>

        {/* Trade List */}
        {isLoading ? (
          <>
            <div className="hidden lg:block">
              <TradeTableSkeleton />
            </div>
            <div className="lg:hidden">
              <TradeCardListSkeleton />
            </div>
          </>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block">
              <TradeTable
                trades={trades}
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={handleSort}
                onEdit={handleEditTrade}
                onDelete={handleDeleteTrade}
                onShare={handleShareTrade}
                onCloseTrade={handleCloseTrade}
              />
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden space-y-3">
              {trades.length === 0 ? (
                <div className="text-center py-12">
                  <svg
                    className="w-12 h-12 text-gray-600 mx-auto mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                  <p className="text-gray-400 font-space-grotesk">No trades found</p>
                  <p className="text-sm text-gray-500 font-space-grotesk mt-1">
                    Start logging your trades to see them here
                  </p>
                </div>
              ) : (
                trades.map((trade) => (
                  <TradeCard
                    key={trade.id}
                    trade={trade}
                    onEdit={handleEditTrade}
                    onDelete={handleDeleteTrade}
                    onCloseTrade={handleCloseTrade}
                  />
                ))
              )}
            </div>
          </>
        )}

        {/* Pagination - outside loading state to stay visible */}
        {pagination.totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={pagination.totalPages}
            pageNumbers={pageNumbers}
            onPageChange={setCurrentPage}
            keyPrefix="trades-"
          />
        )}
          </>
        )}
      </div>

      {/* Mobile Filter Sheet */}
      <TradeFilterSheet
        isOpen={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
        uniqueTokens={metadata.uniqueTokens}
        uniqueCallers={metadata.uniqueCallers}
      />

      {/* Mobile Sticky Add Button */}
      <div
        className={`fixed bottom-20 left-0 right-0 px-4 z-30 ${
          journalMode === "basic" ? "hidden" : "sm:hidden"
        }`}
      >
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

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteConfirmTrade !== null}
        onClose={() => setDeleteConfirmTrade(null)}
        onConfirm={confirmDelete}
        title="Delete Trade?"
        message={
          deleteConfirmTrade
            ? `Are you sure you want to delete this ${deleteConfirmTrade.token} ${deleteConfirmTrade.typeOfTrade.toLowerCase()} trade? This action cannot be undone.`
            : ""
        }
        isDeleting={isDeleting}
      />
    </div>
  );
}
