"use client";

interface SkeletonPulseProps {
  className?: string;
  style?: React.CSSProperties;
}

function SkeletonPulse({ className, style }: SkeletonPulseProps) {
  return (
    <div
      className={`animate-pulse bg-white/5 rounded ${className}`}
      style={{ animationDuration: "1.5s", ...style }}
    />
  );
}

function KPICardSkeleton() {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <SkeletonPulse className="h-3 w-20 mb-3" />
      <SkeletonPulse className="h-8 w-28 mb-2" />
      <SkeletonPulse className="h-3 w-16" />
    </div>
  );
}

function ChartSkeleton({ height = "h-[200px] lg:h-[300px]" }: { height?: string }) {
  return (
    <div
      className={`rounded-xl p-4 ${height}`}
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <SkeletonPulse className="h-4 w-32 mb-4" />
      <div className="h-[calc(100%-32px)] flex items-end gap-2">
        {[42, 68, 35, 82, 56, 73, 48].map((barHeight, i) => (
          <SkeletonPulse
            key={i}
            className="flex-1 rounded"
            style={{ height: `${barHeight}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function BreakdownSkeleton() {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <SkeletonPulse className="h-4 w-32 mb-4" />
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
          <div className="flex items-center gap-3">
            <SkeletonPulse className="w-8 h-8 rounded-lg" />
            <div>
              <SkeletonPulse className="h-4 w-16 mb-1" />
              <SkeletonPulse className="h-3 w-12" />
            </div>
          </div>
          <div className="text-right">
            <SkeletonPulse className="h-4 w-16 mb-1" />
            <SkeletonPulse className="h-3 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* KPI Grid Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <KPICardSkeleton key={i} />
        ))}
      </div>

      {/* Stats Strip Skeleton */}
      <div
        className="rounded-xl p-4"
        style={{
          background: "rgba(255, 255, 255, 0.05)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <div className="flex gap-8 overflow-x-auto">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="min-w-[120px]">
              <SkeletonPulse className="h-3 w-20 mb-2" />
              <SkeletonPulse className="h-5 w-16" />
            </div>
          ))}
        </div>
      </div>

      {/* Charts Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSkeleton />
        <ChartSkeleton height="h-[200px] lg:h-[300px]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSkeleton height="h-[200px] lg:h-[250px]" />
        <ChartSkeleton height="h-[200px] lg:h-[250px]" />
      </div>

      {/* Breakdowns Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <BreakdownSkeleton />
        <BreakdownSkeleton />
        <BreakdownSkeleton />
      </div>
    </div>
  );
}
