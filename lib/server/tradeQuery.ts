import { LEVERAGE_MAX } from "@/lib/types/trade";
import { sanitizeFilterTerm } from "@/lib/server/appAccess";
import {
  endOfDayExclusiveInstant,
  isDayKey,
  normalizeTimezone,
  resolveJournalRange,
  startOfDayInstant,
} from "@/lib/utils/journalRange";

/**
 * Filters shared by GET /api/trades, /api/trades/stats and /api/trades/analytics.
 * Keeping one parser means the Trades list, its summary strip and the Dashboard
 * can never disagree about which trades a range contains.
 */
export interface TradeQueryFilters {
  timezone: string;
  /** Inclusive lower bound (ISO instant), from the start of dateFrom in `timezone`. */
  fromInstant: string | null;
  /** Exclusive upper bound (ISO instant), the start of the day after dateTo. */
  toInstantExclusive: string | null;
  token?: string;
  caller?: string;
  typeOfTrade?: "Long" | "Short";
  minLeverage?: number;
  maxLeverage?: number;
  reasonForEntry?: string;
}

export type ParsedTradeQuery =
  | { ok: true; filters: TradeQueryFilters }
  | { ok: false; error: string };

function clampLeverage(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return undefined;
  return Math.min(Math.max(parsed, 1), LEVERAGE_MAX);
}

export function parseTradeQuery(searchParams: URLSearchParams, now: Date = new Date()): ParsedTradeQuery {
  const timezone = normalizeTimezone(searchParams.get("tz"));

  let dateFrom = searchParams.get("dateFrom");
  let dateTo = searchParams.get("dateTo");

  // Older clients sent ?period=7d|30d|60d|all instead of explicit dates.
  const period = searchParams.get("period");
  if (!dateFrom && !dateTo && (period === "7d" || period === "30d" || period === "60d")) {
    const resolved = resolveJournalRange({ preset: period }, timezone, now);
    dateFrom = resolved.from;
    dateTo = resolved.to;
  }

  if (dateFrom && !isDayKey(dateFrom)) return { ok: false, error: "dateFrom must be a date (yyyy-MM-dd)" };
  if (dateTo && !isDayKey(dateTo)) return { ok: false, error: "dateTo must be a date (yyyy-MM-dd)" };
  if (dateFrom && dateTo && dateFrom > dateTo) {
    return { ok: false, error: "The start date must be on or before the end date" };
  }

  const typeOfTrade = searchParams.get("typeOfTrade");

  return {
    ok: true,
    filters: {
      timezone,
      fromInstant: dateFrom ? startOfDayInstant(dateFrom, timezone) : null,
      toInstantExclusive: dateTo ? endOfDayExclusiveInstant(dateTo, timezone) : null,
      token: sanitizeFilterTerm(searchParams.get("token"), 20) || undefined,
      caller: sanitizeFilterTerm(searchParams.get("caller"), 100) || undefined,
      typeOfTrade: typeOfTrade === "Long" || typeOfTrade === "Short" ? typeOfTrade : undefined,
      minLeverage: clampLeverage(searchParams.get("minLeverage")),
      maxLeverage: clampLeverage(searchParams.get("maxLeverage")),
      reasonForEntry: sanitizeFilterTerm(searchParams.get("reasonForEntry"), 100) || undefined,
    },
  };
}

// Structural type for the Supabase/PostgREST filter builder methods we use.
interface FilterableTradeQuery<Q> {
  eq(column: string, value: string | number): Q;
  gte(column: string, value: string | number): Q;
  lt(column: string, value: string | number): Q;
  lte(column: string, value: string | number): Q;
  ilike(column: string, pattern: string): Q;
}

export function applyTradeFilters<Q extends FilterableTradeQuery<Q>>(query: Q, filters: TradeQueryFilters): Q {
  let next = query;
  if (filters.fromInstant) next = next.gte("time_of_trade", filters.fromInstant);
  if (filters.toInstantExclusive) next = next.lt("time_of_trade", filters.toInstantExclusive);
  if (filters.token) next = next.eq("token", filters.token);
  if (filters.caller) next = next.eq("caller", filters.caller);
  if (filters.typeOfTrade) next = next.eq("type_of_trade", filters.typeOfTrade);
  if (filters.minLeverage !== undefined) next = next.gte("leverage", filters.minLeverage);
  if (filters.maxLeverage !== undefined) next = next.lte("leverage", filters.maxLeverage);
  if (filters.reasonForEntry) next = next.ilike("reason_for_entry", `%${filters.reasonForEntry}%`);
  return next;
}
