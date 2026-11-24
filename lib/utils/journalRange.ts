// The trade-journal date range shared by the Trades list and the Dashboard.
//
// Ranges are whole calendar days in the member's trade timezone (the same
// timezone trade times are displayed in), inclusive at both ends. "7 Days"
// means today plus the six days before it. The client resolves a range to
// day keys; the server turns day keys into UTC instants with the same
// timezone, so both screens filter on exactly the same boundaries.

import { DEFAULT_TRADE_TIMEZONE, TIMEZONE_OPTIONS, fromDatetimeLocalValue, toDatetimeLocalValue } from "./timezone";

export type JournalRangePreset = "7d" | "30d" | "60d" | "all" | "custom";

export interface JournalRange {
  preset: JournalRangePreset;
  /** Custom range start, "yyyy-MM-dd" (inclusive). */
  from?: string;
  /** Custom range end, "yyyy-MM-dd" (inclusive). */
  to?: string;
}

export const DEFAULT_JOURNAL_RANGE: JournalRange = { preset: "all" };

export const JOURNAL_RANGE_OPTIONS: { value: JournalRangePreset; label: string; days?: number }[] = [
  { value: "7d", label: "7 Days", days: 7 },
  { value: "30d", label: "30 Days", days: 30 },
  { value: "60d", label: "60 Days", days: 60 },
  { value: "all", label: "All Time" },
  { value: "custom", label: "Custom" },
];

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar date written as "yyyy-MM-dd". */
export function isDayKey(value: unknown): value is string {
  if (typeof value !== "string" || !DAY_KEY.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isSupportedTimezone(value: unknown): value is string {
  return typeof value === "string" && TIMEZONE_OPTIONS.some((option) => option.value === value);
}

export function normalizeTimezone(value: unknown): string {
  return isSupportedTimezone(value) ? value : DEFAULT_TRADE_TIMEZONE;
}

/** Today's date ("yyyy-MM-dd") in `timezone`. */
export function todayInTimezone(timezone: string, now: Date = new Date()): string {
  return toDatetimeLocalValue(now, timezone).slice(0, 10);
}

/** Shift a "yyyy-MM-dd" day key by whole days. */
export function addDays(dayKey: string, days: number): string {
  const date = new Date(`${dayKey}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export interface ResolvedJournalRange {
  /** Inclusive first day, or null for no lower bound. */
  from: string | null;
  /** Inclusive last day, or null for no upper bound. */
  to: string | null;
}

/** Turn a preset or custom range into concrete day keys in `timezone`. */
export function resolveJournalRange(
  range: JournalRange,
  timezone: string,
  now: Date = new Date(),
): ResolvedJournalRange {
  if (range.preset === "custom") {
    return {
      from: isDayKey(range.from) ? range.from : null,
      to: isDayKey(range.to) ? range.to : null,
    };
  }
  const days = JOURNAL_RANGE_OPTIONS.find((option) => option.value === range.preset)?.days;
  if (!days) return { from: null, to: null };
  const today = todayInTimezone(timezone, now);
  return { from: addDays(today, -(days - 1)), to: today };
}

/** Problem with a custom range the member is typing, or null when it is usable. */
export function getCustomRangeProblem(from: string | undefined, to: string | undefined): string | null {
  if (!from || !to) return "Choose a start and an end date.";
  if (!isDayKey(from) || !isDayKey(to)) return "Enter valid dates.";
  if (from > to) return "The start date must be on or before the end date.";
  return null;
}

/** First instant of `dayKey` in `timezone`, as an ISO UTC string. */
export function startOfDayInstant(dayKey: string, timezone: string): string {
  return fromDatetimeLocalValue(`${dayKey}T00:00`, timezone);
}

/** First instant after `dayKey` ends in `timezone` (exclusive upper bound). */
export function endOfDayExclusiveInstant(dayKey: string, timezone: string): string {
  return startOfDayInstant(addDays(dayKey, 1), timezone);
}

/** Query parameters both journal APIs understand: dateFrom, dateTo, tz. */
export function journalRangeSearchParams(range: JournalRange, timezone: string, now: Date = new Date()) {
  const params = new URLSearchParams();
  const resolved = resolveJournalRange(range, timezone, now);
  if (resolved.from) params.set("dateFrom", resolved.from);
  if (resolved.to) params.set("dateTo", resolved.to);
  params.set("tz", timezone);
  return params;
}

/** Validate a range read from storage or a URL; falls back to the default. */
export function parseJournalRange(value: unknown): JournalRange {
  if (!value || typeof value !== "object") return DEFAULT_JOURNAL_RANGE;
  const candidate = value as Partial<JournalRange>;
  const preset = JOURNAL_RANGE_OPTIONS.find((option) => option.value === candidate.preset)?.value;
  if (!preset) return DEFAULT_JOURNAL_RANGE;
  if (preset !== "custom") return { preset };
  if (getCustomRangeProblem(candidate.from, candidate.to)) return DEFAULT_JOURNAL_RANGE;
  return { preset, from: candidate.from, to: candidate.to };
}

/** "Nov 19 – Nov 25, 2026" style label for a resolved range. */
export function formatResolvedRange(resolved: ResolvedJournalRange): string | null {
  if (!resolved.from || !resolved.to) return null;
  const format = (dayKey: string, withYear: boolean) =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
      ...(withYear ? { year: "numeric" } : {}),
    }).format(new Date(`${dayKey}T00:00:00Z`));
  if (resolved.from === resolved.to) return format(resolved.from, true);
  const sameYear = resolved.from.slice(0, 4) === resolved.to.slice(0, 4);
  return `${format(resolved.from, !sameYear)} – ${format(resolved.to, true)}`;
}
