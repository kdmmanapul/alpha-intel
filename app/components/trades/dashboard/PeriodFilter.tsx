"use client";

import type { TimePeriod } from "@/lib/types/dashboard";
import { TIME_PERIODS } from "@/lib/types/dashboard";

interface PeriodFilterProps {
  period: TimePeriod;
  onPeriodChange: (period: TimePeriod) => void;
}

export default function PeriodFilter({ period, onPeriodChange }: PeriodFilterProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {TIME_PERIODS.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onPeriodChange(value)}
          className={`px-4 py-2 rounded-full text-sm font-medium font-space-grotesk whitespace-nowrap transition-all ${
            period === value
              ? "bg-lime-400 text-[#090B09]"
              : "text-gray-400 hover:text-white"
          }`}
          style={{
            background:
              period === value
                ? "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)"
                : "rgba(255, 255, 255, 0.05)",
            border:
              period === value
                ? "none"
                : "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
