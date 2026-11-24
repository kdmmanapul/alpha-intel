"use client";

import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useDashboardStats } from "@/lib/hooks/useDashboardStats";
import { useJournalRange } from "@/lib/hooks/useJournalRange";
import { journalRangeSearchParams } from "@/lib/utils/journalRange";
import AccessRestrictionBanner from "@/app/components/ui/AccessRestrictionBanner";
import JournalRangeFilter from "@/app/components/trades/JournalRangeFilter";
import { createClient } from "@/lib/supabase/client";
import { launchOAuth } from "@/lib/auth/oauth";

const DISCORD_INVITE_URL = "https://discord.com/invite/alphaintel";

import {
  KPIGrid,
  StatsStrip,
  EquityCurveChart,
  WinLossDonut,
  DayOfWeekChart,
  TokenChart,
  BreakdownCard,
  DashboardSkeleton,
} from "@/app/components/trades/dashboard";

export default function DashboardPage() {
  const { loading: authLoading, hasCoursesAccess, user } = useAuthContext();
  const { range, setRange, resolved, timezone, ready } = useJournalRange();
  const rangeQuery = journalRangeSearchParams(range, timezone).toString();
  const { stats, analytics, isLoading } = useDashboardStats(
    rangeQuery,
    ready && !!user && hasCoursesAccess,
  );
  const supabase = createClient();

  // Check if user has Discord connected
  const hasDiscordConnected = user?.identities?.some(
    (identity) => identity.provider === "discord"
  ) ?? false;

  const handleConnectDiscord = async () => {
    if (!supabase) return;

    await launchOAuth({ supabase, provider: "discord", next: "/trades/dashboard" });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen px-4 lg:px-6 py-6">
        <DashboardSkeleton />
      </div>
    );
  }

  if (!user) {
    return (
      <AccessRestrictionBanner
        title="Login Required"
        message="Please log in to access the Dashboard. You'll need a verified account to view analytics."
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
            : "The Dashboard is only available to verified users. Please connect your Discord account and ensure you have the MEXC Verified role in our Discord server."
        }
        actionLabel={hasDiscordConnected ? "Contact Admins on Discord" : "Connect Discord Account"}
        onAction={hasDiscordConnected ? undefined : handleConnectDiscord}
        actionHref={hasDiscordConnected ? DISCORD_INVITE_URL : undefined}
        showSyncHelp={hasDiscordConnected}
      />
    );
  }

  const tradeTypeData = [
    analytics.tradeTypeStats.long,
    analytics.tradeTypeStats.short,
  ].filter((t) => t.trades > 0);

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <div className="px-4 lg:px-6 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white font-space-grotesk">
              Dashboard
            </h1>
            <p className="text-sm text-gray-400 font-space-grotesk mt-1">
              Track your trading performance over time
            </p>
          </div>
        </div>

        {/* Date range - shared with the Trades list */}
        <div className="mb-6">
          <JournalRangeFilter
            range={range}
            resolved={resolved}
            timezone={timezone}
            onChange={setRange}
          />
        </div>

        {isLoading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-6">
            {/* KPI Grid */}
            <KPIGrid stats={stats} />

            {/* Secondary Stats Strip */}
            <StatsStrip stats={stats} />

            {/* Charts Row 1 - Equity Curve and Win/Loss Donut */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <EquityCurveChart data={analytics.equityCurve} />
              <WinLossDonut stats={stats} />
            </div>

            {/* Charts Row 2 - Day of Week and Token Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DayOfWeekChart data={analytics.dayOfWeekStats} />
              <TokenChart data={analytics.tokenStats} />
            </div>

            {/* Breakdowns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <BreakdownCard
                title="By Token"
                data={analytics.tokenStats}
                type="token"
              />
              <BreakdownCard
                title="By Type"
                data={tradeTypeData}
                type="type"
              />
              <BreakdownCard
                title="By Caller"
                data={analytics.callerStats}
                type="caller"
              />
            </div>

            {/* Empty State */}
            {stats.totalTrades === 0 && (
              <div
                className="rounded-xl p-8 text-center"
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                <svg
                  className="w-16 h-16 text-gray-600 mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                <h3 className="text-lg font-medium text-white font-space-grotesk mb-2">
                  No Trades in This Period
                </h3>
                <p className="text-gray-400 font-space-grotesk max-w-sm mx-auto">
                  Start logging trades to see your performance analytics here.
                  Try selecting a different time period or add new trades.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
