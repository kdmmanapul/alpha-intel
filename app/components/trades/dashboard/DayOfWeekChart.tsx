"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { DayOfWeekStats } from "@/lib/types/dashboard";
import { formatCurrency } from "@/lib/utils/tradeCalculations";

interface DayOfWeekChartProps {
  data: DayOfWeekStats[];
}

interface TooltipPayload {
  value: number;
  payload: DayOfWeekStats;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  return (
    <div
      className="rounded-xl p-3 font-space-grotesk backdrop-blur-xl shadow-xl"
      style={{
        background: "rgba(20, 22, 20, 0.75)",
        border: "1px solid rgba(255, 255, 255, 0.12)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
      }}
    >
      <p className="text-sm font-medium text-white mb-1">{data.day}</p>
      <p className="text-xs text-gray-400">
        PNL: <span className={data.pnl >= 0 ? "text-lime-400" : "text-red-400"}>
          {formatCurrency(data.pnl)}
        </span>
      </p>
      <p className="text-xs text-gray-400">Trades: {data.trades}</p>
      <p className="text-xs text-gray-400">Win Rate: {data.winRate.toFixed(1)}%</p>
    </div>
  );
}

export default function DayOfWeekChart({ data }: DayOfWeekChartProps) {
  const hasData = data.some((d) => d.trades > 0);

  if (!hasData) {
    return (
      <div
        className="rounded-xl p-4 h-[200px] lg:h-[300px] flex items-center justify-center"
        style={{
          background: "rgba(255, 255, 255, 0.05)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <p className="text-gray-500 font-space-grotesk">No trade data available</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <h3 className="text-sm font-medium text-white font-space-grotesk mb-4">
        PNL by Day of Week
      </h3>
      <div className="h-[200px] lg:h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <XAxis
              dataKey="day"
              tick={{ fill: "#9CA3AF", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "rgba(255, 255, 255, 0.1)" }}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <YAxis
              tick={{ fill: "#9CA3AF", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `$${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                fill: "rgba(255, 255, 255, 0.08)",
                stroke: "rgba(255, 255, 255, 0.15)",
                strokeWidth: 1,
                radius: 4,
              }}
            />
            <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.pnl >= 0 ? "#A2FE00" : "#ef4444"}
                  fillOpacity={0.8}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
