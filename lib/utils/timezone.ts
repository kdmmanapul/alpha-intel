// Trade timezone preference. Defaults to GMT+8 per community request;
// users can pick any offset and the choice persists on the device.

const STORAGE_KEY = "alpha-intel:trade-timezone";

// IANA Etc/GMT zones use inverted signs: Etc/GMT-8 is UTC+8.
export const DEFAULT_TRADE_TIMEZONE = "Etc/GMT-8";

export interface TimezoneOption {
  value: string;
  label: string;
}

function buildOffsetOptions(): TimezoneOption[] {
  const options: TimezoneOption[] = [];
  for (let offset = -12; offset <= 14; offset++) {
    const value =
      offset === 0 ? "Etc/UTC" : offset > 0 ? `Etc/GMT-${offset}` : `Etc/GMT+${-offset}`;
    const label = offset === 0 ? "GMT+0 (UTC)" : offset > 0 ? `GMT+${offset}` : `GMT${offset}`;
    options.push({ value, label });
  }
  return options;
}

export const TIMEZONE_OPTIONS: TimezoneOption[] = buildOffsetOptions();

export function timezoneLabel(timezone: string): string {
  return TIMEZONE_OPTIONS.find((option) => option.value === timezone)?.label ?? timezone;
}

export function getTradeTimezone(): string {
  if (typeof window === "undefined") return DEFAULT_TRADE_TIMEZONE;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored && TIMEZONE_OPTIONS.some((option) => option.value === stored)) {
    return stored;
  }
  return DEFAULT_TRADE_TIMEZONE;
}

export function setTradeTimezone(timezone: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, timezone);
  window.dispatchEvent(new CustomEvent("trade-timezone-change", { detail: timezone }));
}

/** Offset of `timezone` from UTC (in ms) at the given instant. */
function getTimezoneOffsetMs(timezone: string, at: Date): number {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts: Record<string, string> = {};
  for (const part of formatter.formatToParts(at)) {
    parts[part.type] = part.value;
  }
  const wallTimeUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour) === 24 ? 0 : Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return wallTimeUtc - at.getTime();
}

/** ISO instant -> "yyyy-MM-ddTHH:mm" wall time in `timezone` (for datetime-local inputs). */
export function toDatetimeLocalValue(iso: string | Date, timezone: string): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) return "";
  const shifted = new Date(date.getTime() + getTimezoneOffsetMs(timezone, date));
  return shifted.toISOString().slice(0, 16);
}

/** "yyyy-MM-ddTHH:mm" wall time in `timezone` -> ISO UTC instant. */
export function fromDatetimeLocalValue(value: string, timezone: string): string {
  if (!value) return "";
  const asUtc = new Date(`${value}:00Z`);
  if (Number.isNaN(asUtc.getTime())) return "";
  const offset = getTimezoneOffsetMs(timezone, asUtc);
  return new Date(asUtc.getTime() - offset).toISOString();
}

/** "yyyy-MM-dd" day key of an instant in `timezone` (calendar grouping). */
export function dayKeyInTimezone(iso: string, timezone: string): string {
  return toDatetimeLocalValue(iso, timezone).slice(0, 10);
}

/** Human-friendly trade time, e.g. "Jul 18, 2026 21:30". */
export function formatTradeTime(iso: string, timezone: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}
