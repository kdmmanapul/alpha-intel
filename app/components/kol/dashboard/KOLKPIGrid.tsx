"use client";

import type { KOLStats } from "@/lib/types/kol";

interface KOLKPIGridProps {
  stats: KOLStats;
}

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
}

function KPICard({ title, value, change, icon }: KPICardProps) {
  return (
    <div
      className="rounded-xl p-5"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg bg-lime-500/10">
          {icon}
        </div>
        {change !== undefined && (
          <span
            className={`text-xs font-medium font-space-grotesk px-2 py-0.5 rounded ${
              change >= 0
                ? "bg-lime-500/10 text-lime-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            {change >= 0 ? "+" : ""}{change}%
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-white font-space-grotesk mb-1">
        {value}
      </p>
      <p className="text-sm text-gray-400 font-space-grotesk">
        {title}
      </p>
    </div>
  );
}

export default function KOLKPIGrid({ stats }: KOLKPIGridProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <KPICard
        title="Total Referrals"
        value={stats.totalReferrals}
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 00-3-3.87" />
            <path d="M16 3.13a4 4 0 010 7.75" />
          </svg>
        }
      />
      <KPICard
        title="This Month"
        value={stats.referralsThisMonth}
        change={stats.growthRate}
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        }
      />
      <KPICard
        title="This Week"
        value={stats.referralsThisWeek}
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        }
      />
      <KPICard
        title="Growth Rate"
        value={`${stats.growthRate >= 0 ? "+" : ""}${stats.growthRate}%`}
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
            <line x1="12" y1="20" x2="12" y2="10" />
            <line x1="18" y1="20" x2="18" y2="4" />
            <line x1="6" y1="20" x2="6" y2="16" />
          </svg>
        }
      />
    </div>
  );
}
