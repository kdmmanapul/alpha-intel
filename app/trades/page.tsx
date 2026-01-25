"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import AddTradeModal from "@/app/components/modal/AddTradeModal";
import DeleteConfirmModal from "@/app/components/modal/DeleteConfirmModal";
import {
  TradeTable,
  TradeCard,
  TradeSummaryStrip,
  TradeFilters,
  TradeFilterSheet,
  TradeTableSkeleton,
  TradeCardListSkeleton,
  TradeSummaryStripSkeleton,
} from "@/app/components/trades";
import { useTrades } from "@/lib/hooks/useTrades";
import { useTradeStats } from "@/lib/hooks/useTradeStats";
import { useTradeFilters, useTradeSorting } from "@/lib/hooks/useTradeFilters";
import { exportTradesToCSV } from "@/lib/utils/csvExport";
import type { Trade, TradeFormData } from "@/lib/types/trade";
import type { TradeFormInput } from "@/lib/validations/trade";

function formInputToTradeData(input: TradeFormInput): TradeFormData {
  return {
    reasonForEntry: input.reasonForEntry,
    token: input.token,
    timeOfTrade: input.timeOfTrade,
    amountCostMargin: input.amountCostMargin,
    typeOfTrade: input.typeOfTrade,
    entryPrice: input.entryPrice,
    exitPrice: input.exitPrice ?? null,
    leverage: input.leverage,
    startMoney: input.startMoney,
    caller: input.caller ?? '',
  };
}

export default function TradesPage() {
  const router = useRouter();
  const { loading: authLoading, hasCoursesAccess } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const { trades, metadata, isLoading, addTrade, updateTrade, deleteTrade } = useTrades();

  useEffect(() => {
    if (!authLoading && !hasCoursesAccess) {
      router.push("/no-access");
    }
  }, [authLoading, hasCoursesAccess, router]);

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

  if (!hasCoursesAccess) {
    return null;
  }
  const stats = useTradeStats(trades);
  const { filters, setFilter, resetFilters, filteredTrades, hasActiveFilters } =
    useTradeFilters(trades);
  const { sortField, sortDirection, setSorting, sortedTrades } =
    useTradeSorting(filteredTrades);

  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [deleteConfirmTrade, setDeleteConfirmTrade] = useState<Trade | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (filters.token && !metadata.uniqueTokens.includes(filters.token)) {
      setFilter("token", undefined);
    }
    if (filters.caller && !metadata.uniqueCallers.includes(filters.caller)) {
      setFilter("caller", undefined);
    }
  }, [metadata.uniqueTokens, metadata.uniqueCallers, filters.token, filters.caller, setFilter]);

  const handleAddTrade = useCallback(() => {
    openModal({
      component: (
        <AddTradeModal
          onClose={closeModal}
          onSubmit={async (data) => {
            const tradeData = formInputToTradeData(data);
            await addTrade(tradeData);
            return {} as Trade;
          }}
        />
      ),
      maxWidth: "700px",
    });
  }, [openModal, closeModal, addTrade]);

  const handleEditTrade = useCallback(
    (trade: Trade) => {
      openModal({
        component: (
          <AddTradeModal
            onClose={closeModal}
            onSubmit={async (data) => {
              const tradeData = formInputToTradeData(data);
              await updateTrade(trade.id, tradeData);
              return {} as Trade;
            }}
            initialData={trade}
            isEditing
          />
        ),
        maxWidth: "700px",
      });
    },
    [openModal, closeModal, updateTrade]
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

  const handleExport = useCallback(() => {
    exportTradesToCSV(sortedTrades);
  }, [sortedTrades]);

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
            {/* Export Button */}
            <button
              onClick={handleExport}
              disabled={sortedTrades.length === 0}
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
              Export CSV
            </button>

            {/* Mobile Filter Button */}
            <button
              onClick={() => setIsFilterSheetOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-gray-300 border border-white/10 hover:border-white/20 transition-colors"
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
            onFilterChange={setFilter}
            onReset={resetFilters}
            hasActiveFilters={hasActiveFilters}
            uniqueTokens={metadata.uniqueTokens}
            uniqueCallers={metadata.uniqueCallers}
          />
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mt-6 mb-4">
          <p className="text-sm text-gray-400 font-space-grotesk">
            Showing {sortedTrades.length} of {trades.length} trades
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
                trades={sortedTrades}
                sortField={sortField}
                sortDirection={sortDirection}
                onSort={setSorting}
                onEdit={handleEditTrade}
                onDelete={handleDeleteTrade}
              />
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden space-y-3">
              {sortedTrades.length === 0 ? (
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
                sortedTrades.map((trade) => (
                  <TradeCard
                    key={trade.id}
                    trade={trade}
                    onEdit={handleEditTrade}
                    onDelete={handleDeleteTrade}
                  />
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* Mobile Filter Sheet */}
      <TradeFilterSheet
        isOpen={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        filters={filters}
        onFilterChange={setFilter}
        onReset={resetFilters}
        hasActiveFilters={hasActiveFilters}
        uniqueTokens={metadata.uniqueTokens}
        uniqueCallers={metadata.uniqueCallers}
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
