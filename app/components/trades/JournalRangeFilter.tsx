"use client";

import { useEffect, useState } from "react";
import {
  JOURNAL_RANGE_OPTIONS,
  addDays,
  formatResolvedRange,
  getCustomRangeProblem,
  todayInTimezone,
  type JournalRange,
  type JournalRangePreset,
  type ResolvedJournalRange,
} from "@/lib/utils/journalRange";
import { timezoneLabel } from "@/lib/utils/timezone";

interface JournalRangeFilterProps {
  range: JournalRange;
  resolved: ResolvedJournalRange;
  timezone: string;
  onChange: (range: JournalRange) => void;
}

const inputStyle = {
  background: "rgba(255, 255, 255, 0.08)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  colorScheme: "dark" as const,
};

/**
 * Date range picker shared by the Trades list and the Dashboard. The selection
 * is stored once (see useJournalRange), so both screens always cover the same
 * days, counted in the member's trade timezone.
 */
export default function JournalRangeFilter({ range, resolved, timezone, onChange }: JournalRangeFilterProps) {
  const today = todayInTimezone(timezone);
  const [draftFrom, setDraftFrom] = useState(range.from ?? "");
  const [draftTo, setDraftTo] = useState(range.to ?? "");

  // Follow changes made on the other screen or restored from storage.
  useEffect(() => {
    if (range.preset === "custom") {
      setDraftFrom(range.from ?? "");
      setDraftTo(range.to ?? "");
    }
  }, [range.preset, range.from, range.to]);

  const selectPreset = (preset: JournalRangePreset) => {
    if (preset !== "custom") {
      onChange({ preset });
      return;
    }
    if (range.preset === "custom") return;
    // Start the custom range from what is on screen, or the last 30 days.
    const from = resolved.from ?? addDays(today, -29);
    const to = resolved.to ?? today;
    setDraftFrom(from);
    setDraftTo(to);
    onChange({ preset: "custom", from, to });
  };

  const updateDraft = (nextFrom: string, nextTo: string) => {
    setDraftFrom(nextFrom);
    setDraftTo(nextTo);
    if (!getCustomRangeProblem(nextFrom, nextTo)) {
      onChange({ preset: "custom", from: nextFrom, to: nextTo });
    }
  };

  const draftProblem = range.preset === "custom" ? getCustomRangeProblem(draftFrom, draftTo) : null;
  const rangeLabel = formatResolvedRange(resolved);

  return (
    <div className="space-y-3">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide" role="group" aria-label="Date range">
        {JOURNAL_RANGE_OPTIONS.map(({ value, label }) => {
          const active = range.preset === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => selectPreset(value)}
              className={`px-4 py-2 rounded-full text-sm font-medium font-space-grotesk whitespace-nowrap transition-all ${
                active ? "text-[#090B09]" : "text-gray-400 hover:text-white"
              }`}
              style={{
                background: active
                  ? "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)"
                  : "rgba(255, 255, 255, 0.05)",
                border: active ? "none" : "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {range.preset === "custom" && (
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1.5">
            <span className="block text-xs text-gray-400 font-space-grotesk">Start date</span>
            <input
              type="date"
              value={draftFrom}
              max={draftTo || today}
              onChange={(event) => updateDraft(event.target.value, draftTo)}
              className="px-3 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50"
              style={inputStyle}
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-xs text-gray-400 font-space-grotesk">End date</span>
            <input
              type="date"
              value={draftTo}
              min={draftFrom || undefined}
              max={today}
              onChange={(event) => updateDraft(draftFrom, event.target.value)}
              className="px-3 py-2 rounded-lg text-sm text-white font-space-grotesk focus:outline-none focus:ring-1 focus:ring-lime-500/50"
              style={inputStyle}
            />
          </label>
        </div>
      )}

      {draftProblem ? (
        <p className="text-xs text-red-400 font-space-grotesk" role="alert">
          {draftProblem}
        </p>
      ) : (
        <p className="text-xs text-gray-500 font-space-grotesk">
          {rangeLabel ? `${rangeLabel} · ` : "All trades · "}
          {timezoneLabel(timezone)}
        </p>
      )}
    </div>
  );
}
