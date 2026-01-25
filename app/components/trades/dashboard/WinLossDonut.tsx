"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";
import type { DashboardStats } from "@/lib/types/dashboard";

interface WinLossDonutProps {
  stats: DashboardStats;
}

const COLORS = {
  wins: "#A2FE00",
  losses: "#ef4444",
};

export default function WinLossDonut({ stats }: WinLossDonutProps) {
  const data = [
    { name: "Wins", value: stats.winningTrades },
    { name: "Losses", value: stats.losingTrades },
  ];

  const hasNoData = stats.winningTrades === 0 && stats.losingTrades === 0;

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <h3 className="text-sm font-medium text-white font-space-grotesk mb-4">
        Win/Loss Ratio
      </h3>
      <div className="h-[200px] lg:h-[250px] flex items-center justify-center">
        {hasNoData ? (
          <p className="text-gray-500 font-space-grotesk">No trade data available</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="45%"
                innerRadius={50}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
              >
                <Cell fill={COLORS.wins} />
                <Cell fill={COLORS.losses} />
              </Pie>
              <Legend
                verticalAlign="bottom"
                formatter={(value, entry) => {
                  const color = entry.color;
                  return (
                    <span style={{ color: "#9CA3AF" }} className="font-space-grotesk text-sm">
                      {value}: <span style={{ color }}>{entry.payload?.value || 0}</span>
                    </span>
                  );
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
      {!hasNoData && (
        <div className="text-center mt-2">
          <p className={`text-2xl font-bold font-space-grotesk ${stats.winRate >= 50 ? "text-lime-400" : "text-yellow-400"}`}>
            {stats.winRate.toFixed(1)}%
          </p>
          <p className="text-xs text-gray-400 font-space-grotesk">Win Rate</p>
        </div>
      )}
    </div>
  );
}
