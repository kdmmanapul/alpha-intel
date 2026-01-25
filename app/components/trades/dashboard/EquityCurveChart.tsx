"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { EquityCurvePoint } from "@/lib/types/dashboard";
import { formatCurrency } from "@/lib/utils/tradeCalculations";

interface EquityCurveChartProps {
  data: EquityCurvePoint[];
}

interface TooltipPayload {
  value: number;
  payload: EquityCurvePoint;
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
      <p className="text-xs text-gray-400 mb-1">{data.date}</p>
      <p className="text-sm text-white">
        Daily: <span className={data.pnl >= 0 ? "text-lime-400" : "text-red-400"}>
          {formatCurrency(data.pnl)}
        </span>
      </p>
      <p className="text-sm text-white">
        Cumulative: <span className={data.cumulative >= 0 ? "text-lime-400" : "text-red-400"}>
          {formatCurrency(data.cumulative)}
        </span>
      </p>
    </div>
  );
}

export default function EquityCurveChart({ data }: EquityCurveChartProps) {
  if (data.length === 0) {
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

  const isPositive = data.length > 0 && data[data.length - 1].cumulative >= 0;
  const gradientColor = isPositive ? "#A2FE00" : "#ef4444";

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <h3 className="text-sm font-medium text-white font-space-grotesk mb-4">
        Equity Curve
      </h3>
      <div className="h-[200px] lg:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={gradientColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={gradientColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fill: "#9CA3AF", fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: "rgba(255, 255, 255, 0.1)" }}
              tickFormatter={(value) => {
                const date = new Date(value);
                return `${date.getMonth() + 1}/${date.getDate()}`;
              }}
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
                stroke: "rgba(255, 255, 255, 0.2)",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
            />
            <Area
              type="monotone"
              dataKey="cumulative"
              stroke={gradientColor}
              strokeWidth={2}
              fill="url(#equityGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
