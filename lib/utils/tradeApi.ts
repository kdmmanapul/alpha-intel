// Client helpers for the trade journal API.

import type { Trade, TradeFormData } from "@/lib/types/trade";
import type { TradeFormInput } from "@/lib/validations/trade";

/** Hard cap for "load every matching trade" (CSV export, calendar month). */
export const MAX_FETCH_ALL_TRADES = 10_000;
const PAGE_SIZE = 100; // the API's maximum page size

export function formInputToTradeData(input: TradeFormInput): TradeFormData {
  return {
    reasonForEntry: input.reasonForEntry,
    token: input.token,
    timeOfTrade: input.timeOfTrade,
    amountCostMargin: input.amountCostMargin,
    typeOfTrade: input.typeOfTrade,
    entryPrice: input.entryPrice,
    exitPrice: input.exitPrice ?? null,
    leverage: input.leverage,
    caller: input.caller ?? "",
  };
}

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.json();
    return typeof data?.error === "string" ? data.error : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Every trade matching `filterParams` (the same dateFrom/dateTo/tz/token/...
 * parameters the list sends), across all pages. `truncated` is true when the
 * cap was reached.
 */
export async function fetchAllTrades(
  filterParams: URLSearchParams,
  sort: { sortField?: string; sortDirection?: "asc" | "desc" } = {},
): Promise<{ trades: Trade[]; truncated: boolean }> {
  const trades: Trade[] = [];
  for (let page = 1; ; page++) {
    const params = new URLSearchParams(filterParams);
    params.set("page", String(page));
    params.set("limit", String(PAGE_SIZE));
    params.set("sortField", sort.sortField ?? "timeOfTrade");
    params.set("sortDirection", sort.sortDirection ?? "desc");

    const response = await fetch(`/api/trades?${params.toString()}`);
    if (!response.ok) throw new Error(await readError(response, "Failed to load trades"));
    const data = await response.json();
    trades.push(...(data.trades as Trade[]));

    const totalPages = Number(data.pagination?.totalPages ?? 0);
    if (page >= totalPages || (data.trades as Trade[]).length === 0) {
      return { trades, truncated: false };
    }
    if (trades.length >= MAX_FETCH_ALL_TRADES) {
      return { trades: trades.slice(0, MAX_FETCH_ALL_TRADES), truncated: true };
    }
  }
}

export async function createTrade(formData: TradeFormData): Promise<Trade> {
  const response = await fetch("/api/trades", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });
  if (!response.ok) throw new Error(await readError(response, "Failed to add trade"));
  return response.json();
}

/** Whether the member has logged at least one trade (any date). */
export async function hasAnyTrades(): Promise<boolean> {
  const response = await fetch("/api/trades?limit=1");
  if (!response.ok) throw new Error(await readError(response, "Failed to load trades"));
  const data = await response.json();
  return Number(data.pagination?.total ?? 0) > 0;
}
