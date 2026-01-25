"use client";

import { motion } from "framer-motion";

const shimmer = {
  initial: { x: "-100%" },
  animate: { x: "100%" },
};

function Skeleton({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`relative overflow-hidden rounded ${className}`}
      style={{ background: "rgba(255, 255, 255, 0.08)", ...style }}
    >
      <motion.div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.05) 50%, transparent 100%)",
        }}
        variants={shimmer}
        initial="initial"
        animate="animate"
        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
      />
    </div>
  );
}

export function TradeTableSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-white/10">
      {/* Header */}
      <div
        className="grid grid-cols-12 gap-4 px-4 py-3"
        style={{ background: "rgba(255, 255, 255, 0.05)" }}
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
      </div>

      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid grid-cols-12 gap-4 px-4 py-4 border-t border-white/5"
        >
          {Array.from({ length: 12 }).map((_, colIndex) => (
            <Skeleton
              key={colIndex}
              className={`h-4 ${colIndex === 0 ? "w-3/4" : "w-full"}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function TradeCardSkeleton() {
  return (
    <div
      className="rounded-xl p-4 space-y-3"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="space-y-1">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="space-y-1">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="space-y-1">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="space-y-1">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
    </div>
  );
}

export function TradeCardListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <TradeCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TradeSummaryStripSkeleton() {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        {/* Total PNL */}
        <div className="min-w-[100px] space-y-1">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-5 w-20" />
        </div>
        {/* Total Trades */}
        <div className="min-w-[80px] space-y-1">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-5 w-8" />
        </div>
        {/* Win Rate */}
        <div className="min-w-[80px] space-y-1">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-5 w-14" />
        </div>
        {/* W / L */}
        <div className="min-w-[80px] space-y-1">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-5 w-12" />
        </div>
        {/* Avg % Change */}
        <div className="min-w-[100px] space-y-1">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-5 w-16" />
        </div>
        {/* Avg Leverage */}
        <div className="min-w-[80px] space-y-1">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-5 w-10" />
        </div>
      </div>
    </div>
  );
}

export function CalendarSkeleton() {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Month Header */}
      <div className="flex justify-between items-center mb-4">
        <Skeleton className="h-6 w-6 rounded" />
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-6 w-6 rounded" />
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 35 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded" />
        ))}
      </div>
    </div>
  );
}
