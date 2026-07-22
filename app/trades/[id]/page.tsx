"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import AddTradeModal from "@/app/components/modal/AddTradeModal";
import DeleteConfirmModal from "@/app/components/modal/DeleteConfirmModal";
import SharePNLModal from "@/app/components/modal/SharePNLModal";
import {
  formatCurrency,
  formatPercentage,
  formatNumber,
} from "@/lib/utils/tradeCalculations";
import { useTradeTimezone } from "@/lib/hooks/useTradeTimezone";
import { formatTradeTime } from "@/lib/utils/timezone";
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
    caller: input.caller ?? '',
  };
}

export default function TradeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { loading: authLoading, hasCoursesAccess } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const [trade, setTrade] = useState<Trade | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { timezone } = useTradeTimezone();

  useEffect(() => {
    if (!authLoading && !hasCoursesAccess) {
      router.push("/no-access");
    }
  }, [authLoading, hasCoursesAccess, router]);

  useEffect(() => {
    async function fetchTrade() {
      if (!params.id) return;

      try {
        const response = await fetch(`/api/trades/${params.id}`);
        if (response.ok) {
          const data = await response.json();
          setTrade(data);
        } else {
          setTrade(null);
        }
      } catch {
        setTrade(null);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTrade();
  }, [params.id]);

  const handleEdit = useCallback(() => {
    if (!trade) return;

    openModal({
      component: (
        <AddTradeModal
          onClose={closeModal}
          onSubmit={async (data) => {
            const tradeData = formInputToTradeData(data);
            const response = await fetch(`/api/trades/${trade.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(tradeData),
            });
            if (!response.ok) throw new Error("Failed to update trade");
            const updated = await response.json();
            setTrade(updated);
            return updated;
          }}
          initialData={trade}
          isEditing
        />
      ),
      maxWidth: "700px",
    });
  }, [trade, openModal, closeModal]);

  const handleDelete = useCallback(async () => {
    if (!trade) return;
    setIsDeleting(true);
    await fetch(`/api/trades/${trade.id}`, { method: "DELETE" });
    setIsDeleting(false);
    router.push("/trades");
  }, [trade, router]);

  const handleShare = useCallback(() => {
    if (!trade) return;
    openModal({
      component: <SharePNLModal trade={trade} onClose={closeModal} />,
      maxWidth: "fit-content",
    });
  }, [trade, openModal, closeModal]);

  if (authLoading) {
    return (
      <div className="min-h-screen px-4 lg:px-6 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-white/10 rounded" />
          <div className="h-32 bg-white/10 rounded-xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-20 bg-white/10 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!hasCoursesAccess) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen px-4 lg:px-6 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-white/10 rounded" />
          <div className="h-32 bg-white/10 rounded-xl" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-20 bg-white/10 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!trade) {
    return (
      <div className="min-h-screen px-4 lg:px-6 py-6 flex flex-col items-center justify-center">
        <svg
          className="w-16 h-16 text-gray-600 mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h2 className="text-xl font-semibold text-white font-space-grotesk mb-2">
          Trade Not Found
        </h2>
        <p className="text-gray-400 font-space-grotesk mb-6">
          The trade you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          href="/trades"
          className="px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-[#090B09]"
          style={{
            background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
          }}
        >
          Back to Trades
        </Link>
      </div>
    );
  }

  const formattedDate = formatTradeTime(trade.timeOfTrade, timezone);

  return (
    <div className="min-h-screen px-4 lg:px-6 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 font-space-grotesk mb-6">
        <Link href="/trades" className="hover:text-white transition-colors">
          Trade Logs
        </Link>
        <span>/</span>
        <span className="text-white">{trade.token}</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-white font-space-grotesk">
            {trade.token}
          </h1>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium font-space-grotesk ${
              trade.typeOfTrade === "Long"
                ? "bg-lime-500/20 text-lime-400"
                : "bg-red-500/20 text-red-400"
            }`}
          >
            {trade.typeOfTrade}
          </span>
          {trade.isOpen && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium font-space-grotesk bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              Open
            </span>
          )}
          {trade.caller && (
            <span className="px-3 py-1 rounded-full text-sm font-medium font-space-grotesk bg-purple-500/20 text-purple-400 border border-purple-500/30">
              {trade.caller}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-[#090B09]"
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
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            Share
          </button>
          <button
            onClick={handleEdit}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-gray-300 border border-white/10 hover:border-white/20 hover:bg-white/5 transition-colors"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-red-400 border border-red-500/30 hover:border-red-500/50 hover:bg-red-500/10 transition-colors"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
            Delete
          </button>
        </div>
      </div>

      {/* Reason Card */}
      <div
        className="rounded-xl p-5 mb-6"
        style={{
          background: "rgba(255, 255, 255, 0.05)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <h3 className="text-sm text-gray-400 font-space-grotesk mb-2">
          Notes
        </h3>
        <p className="text-white font-space-grotesk">{trade.reasonForEntry}</p>
        <p className="text-sm text-gray-500 font-space-grotesk mt-3">
          {formattedDate}
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <MetricCard label="Entry Price" value={formatNumber(trade.entryPrice, 6)} />
        <MetricCard
          label="Exit Price"
          value={trade.isOpen ? "Open" : formatNumber(trade.exitPrice, 6)}
          valueClassName={trade.isOpen ? "text-amber-400/80" : "text-white"}
        />
        <MetricCard
          label="PNL %"
          value={trade.isOpen ? "—" : formatPercentage(trade.percentage)}
          valueClassName={
            trade.isOpen
              ? "text-gray-500"
              : (trade.percentage ?? 0) >= 0
              ? "text-lime-400"
              : "text-red-400"
          }
        />
        <MetricCard label="Leverage" value={`${trade.leverage}x`} />
        <MetricCard label="Margin" value={formatCurrency(trade.amountCostMargin)} />
        <MetricCard
          label="Position Size"
          value={formatCurrency(trade.positionNotional)}
        />
      </div>

      {/* PNL Summary */}
      {trade.isOpen ? (
        <div
          className="rounded-xl p-6"
          style={{
            background: "linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(245, 158, 11, 0.05) 100%)",
            border: "1px solid rgba(245, 158, 11, 0.2)",
          }}
        >
          <h3 className="text-sm text-gray-400 font-space-grotesk mb-2">
            Open Position
          </h3>
          <p className="text-3xl font-bold font-space-grotesk text-amber-400">Open</p>
          <p className="text-xs text-gray-500 font-space-grotesk mt-2">
            This position is still open. Edit the trade and enter an exit price to close it and record the PnL.
          </p>
        </div>
      ) : (
        <div
          className="rounded-xl p-6"
          style={{
            background:
              trade.totalPNL >= 0
                ? "linear-gradient(135deg, rgba(132, 204, 22, 0.1) 0%, rgba(132, 204, 22, 0.05) 100%)"
                : "linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)",
            border:
              trade.totalPNL >= 0
                ? "1px solid rgba(132, 204, 22, 0.2)"
                : "1px solid rgba(239, 68, 68, 0.2)",
          }}
        >
          <h3 className="text-sm text-gray-400 font-space-grotesk mb-2">
            Total Profit / Loss
          </h3>
          <p
            className={`text-3xl font-bold font-space-grotesk ${
              trade.totalPNL >= 0 ? "text-lime-400" : "text-red-400"
            }`}
          >
            {formatCurrency(trade.totalPNL)}
          </p>
        </div>
      )}

      {/* Timestamps */}
      <div className="mt-6 pt-6 border-t border-white/10 flex flex-wrap gap-6 text-xs text-gray-500 font-space-grotesk">
        <div>
          <span className="text-gray-600">Created: </span>
          {format(parseISO(trade.createdAt), "MMM d, yyyy HH:mm")}
        </div>
        <div>
          <span className="text-gray-600">Updated: </span>
          {format(parseISO(trade.updatedAt), "MMM d, yyyy HH:mm")}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Trade?"
        message={`Are you sure you want to delete this ${trade.token} ${trade.typeOfTrade.toLowerCase()} trade? This action cannot be undone.`}
        isDeleting={isDeleting}
      />
    </div>
  );
}

function MetricCard({
  label,
  value,
  valueClassName = "text-white",
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <p className="text-xs text-gray-400 font-space-grotesk mb-1">{label}</p>
      <p className={`text-lg font-semibold font-space-grotesk ${valueClassName}`}>
        {value}
      </p>
    </div>
  );
}
