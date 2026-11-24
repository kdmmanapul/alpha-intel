import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import { tradesToCSV } from "../lib/utils/csvExport.ts";
import { fetchAllTrades, MAX_FETCH_ALL_TRADES } from "../lib/utils/tradeApi.ts";

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");

const trade = (overrides = {}) => ({
  id: "t1",
  reasonForEntry: "Breakout",
  token: "BTC",
  timeOfTrade: "2026-11-24T17:30:00.000Z",
  amountCostMargin: 100,
  typeOfTrade: "Long",
  entryPrice: 1,
  exitPrice: 2,
  isOpen: false,
  leverage: 10,
  caller: "Alpha",
  percentage: 100,
  positionNotional: 1000,
  totalPNL: 1000,
  createdAt: "2026-11-24T17:30:00.000Z",
  updatedAt: "2026-11-24T17:30:00.000Z",
  ...overrides,
});

test("CSV export writes times in the trade timezone and names it", () => {
  const [header, row] = tradesToCSV([trade()], "Etc/GMT-8").split("\n");
  assert.match(header, /Time of Trade \(GMT\+8\)/);
  // 17:30 UTC on Nov 24 is 01:30 on Nov 25 in GMT+8.
  assert.match(row, /,2026-11-25 01:30,/);
});

test("CSV export neutralises spreadsheet formulas in typed text only", () => {
  const csv = tradesToCSV(
    [trade({ reasonForEntry: "=HYPERLINK(\"x\")", caller: "@alpha", token: "-BTC" })],
    "Etc/UTC",
  );
  const row = csv.split("\n")[1];
  assert.match(row, /"'=HYPERLINK\(""x""\)"/);
  assert.match(row, /,'@alpha,/);
  assert.match(row, /,'-BTC,/);
  // Ordinary text, numbers and negative PNL are left alone.
  const plain = tradesToCSV([trade({ reasonForEntry: "123 scalp", totalPNL: -12.5 })], "Etc/UTC").split("\n")[1];
  assert.match(plain, /,123 scalp,/);
  assert.match(plain, /,-12\.50,/);
});

test("fetchAllTrades walks every page with the given filters", async () => {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const params = new URL(url, "http://x").searchParams;
    calls.push(params);
    const page = Number(params.get("page"));
    const trades = page < 3 ? Array.from({ length: 100 }, (_, i) => ({ id: `${page}-${i}` })) : [{ id: "3-0" }];
    return new Response(JSON.stringify({ trades, pagination: { page, totalPages: 3, total: 201 } }));
  };
  try {
    const result = await fetchAllTrades(new URLSearchParams({ dateFrom: "2026-11-01", tz: "Etc/GMT-8" }), {
      sortDirection: "asc",
    });
    assert.equal(result.trades.length, 201);
    assert.equal(result.truncated, false);
    assert.equal(calls.length, 3);
    for (const params of calls) {
      assert.equal(params.get("dateFrom"), "2026-11-01");
      assert.equal(params.get("tz"), "Etc/GMT-8");
      assert.equal(params.get("limit"), "100");
      assert.equal(params.get("sortDirection"), "asc");
    }
  } finally {
    globalThis.fetch = original;
  }
});

test("fetchAllTrades stops at the cap and reports truncation", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const page = Number(new URL(url, "http://x").searchParams.get("page"));
    const trades = Array.from({ length: 100 }, (_, i) => ({ id: `${page}-${i}` }));
    return new Response(JSON.stringify({ trades, pagination: { page, totalPages: 1_000, total: 100_000 } }));
  };
  try {
    const result = await fetchAllTrades(new URLSearchParams());
    assert.equal(result.trades.length, MAX_FETCH_ALL_TRADES);
    assert.equal(result.truncated, true);
  } finally {
    globalThis.fetch = original;
  }
});

test("the Calendar loads every trade in the visible month, not the first page of the list", () => {
  const page = read("app/trades/calendar/page.tsx");
  assert.doesNotMatch(page, /useTrades\(/);
  assert.match(page, /useTradeCalendar\(\{ enabled:/);
  assert.match(page, /hasAnyTrades === false/);

  const hook = read("lib/hooks/useTradeCalendar.ts");
  assert.match(hook, /fetchAllTrades\(params/);
  assert.match(hook, /dateFrom: grid\.from, dateTo: grid\.to, tz: timezone/);
});

test("Export CSV exports every matching trade, in the trade timezone", () => {
  const page = read("app/trades/page.tsx");
  assert.match(page, /await fetchAllMatching\(\)/);
  assert.match(page, /exportTradesToCSV\(allTrades, \{ timezone \}\)/);
  assert.doesNotMatch(page, /exportTradesToCSV\(trades\)/);
});

test("trade list paging has a stable tiebreak and hides database errors", () => {
  const route = read("app/api/trades/route.ts");
  assert.match(route, /\.order\("id", \{ ascending: true \}\)/);
  for (const file of [
    "app/api/trades/route.ts",
    "app/api/trades/[id]/route.ts",
    "app/api/basic-trades/route.ts",
    "app/api/basic-trades/[id]/route.ts",
    "app/api/basic-trades/settings/route.ts",
  ]) {
    assert.doesNotMatch(read(file), /error: error\.message/, file);
  }
});
