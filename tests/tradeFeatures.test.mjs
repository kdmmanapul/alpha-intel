import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_TRADE_TIMEZONE,
  toDatetimeLocalValue,
  fromDatetimeLocalValue,
  dayKeyInTimezone,
  timezoneLabel,
  TIMEZONE_OPTIONS,
} from "../lib/utils/timezone.ts";
import { computeTradeDerived, mapRowToTrade } from "../lib/server/tradeMapping.ts";
import {
  basicTradeSchema,
  basicJournalSettingsSchema,
} from "../lib/validations/basicJournal.ts";
import { liveEventSchema } from "../lib/validations/liveEvent.ts";

// ---------- Timezone ----------

test("default trade timezone is GMT+8", () => {
  assert.equal(DEFAULT_TRADE_TIMEZONE, "Etc/GMT-8");
  assert.equal(timezoneLabel("Etc/GMT-8"), "GMT+8");
});

test("timezone options span GMT-12 to GMT+14", () => {
  assert.equal(TIMEZONE_OPTIONS.length, 27);
  assert.ok(TIMEZONE_OPTIONS.some((o) => o.label === "GMT+8"));
  assert.ok(TIMEZONE_OPTIONS.some((o) => o.label === "GMT-12"));
  assert.ok(TIMEZONE_OPTIONS.some((o) => o.label === "GMT+14"));
});

test("datetime-local round-trips through GMT+8", () => {
  // 2026-07-18 20:30 wall time in GMT+8 is 12:30 UTC
  const iso = fromDatetimeLocalValue("2026-07-18T20:30", "Etc/GMT-8");
  assert.equal(iso, "2026-07-18T12:30:00.000Z");
  const back = toDatetimeLocalValue(iso, "Etc/GMT-8");
  assert.equal(back, "2026-07-18T20:30");
});

test("day key is computed in the selected timezone", () => {
  // 2026-07-18T20:00Z is 2026-07-19 04:00 in GMT+8
  assert.equal(dayKeyInTimezone("2026-07-18T20:00:00.000Z", "Etc/GMT-8"), "2026-07-19");
  assert.equal(dayKeyInTimezone("2026-07-18T20:00:00.000Z", "Etc/UTC"), "2026-07-18");
});

// ---------- Trade derived values ----------

test("closed long trade computes positive PnL", () => {
  const derived = computeTradeDerived({
    amountCostMargin: 100,
    typeOfTrade: "Long",
    entryPrice: 100,
    exitPrice: 110,
    leverage: 10,
  });
  // +10% price move * 10x leverage = +100% on margin
  assert.equal(derived.percentage, 100);
  assert.equal(derived.totalPNL, 100);
  assert.equal(derived.positionNotional, 1000);
  assert.equal(derived.exitPrice, 110);
});

test("open trade leaves PnL null", () => {
  const derived = computeTradeDerived({
    amountCostMargin: 100,
    typeOfTrade: "Long",
    entryPrice: 100,
    exitPrice: null,
    leverage: 10,
  });
  assert.equal(derived.percentage, null);
  assert.equal(derived.totalPNL, null);
  assert.equal(derived.exitPrice, null);
  assert.equal(derived.positionNotional, 1000);
});

test("mapRowToTrade flags open trades", () => {
  const open = mapRowToTrade({
    id: "1", user_id: "u", reason_for_entry: "", token: "BTC",
    time_of_trade: "2026-07-18T00:00:00Z", amount_cost_margin: 100,
    type_of_trade: "Long", entry_price: 100, exit_price: null, leverage: 10,
    caller: "", percentage: null, position_notional: 1000, total_pnl: null,
    created_at: "2026-07-18T00:00:00Z", updated_at: "2026-07-18T00:00:00Z",
  });
  assert.equal(open.isOpen, true);
  assert.equal(open.totalPNL, 0);

  const closed = mapRowToTrade({
    id: "2", user_id: "u", reason_for_entry: "", token: "BTC",
    time_of_trade: "2026-07-18T00:00:00Z", amount_cost_margin: 100,
    type_of_trade: "Long", entry_price: 100, exit_price: 110, leverage: 10,
    caller: "", percentage: 100, position_notional: 1000, total_pnl: 100,
    created_at: "2026-07-18T00:00:00Z", updated_at: "2026-07-18T00:00:00Z",
  });
  assert.equal(closed.isOpen, false);
  assert.equal(closed.totalPNL, 100);
});

// ---------- Basic journal ----------

test("basic trade accepts sheet-style rows", () => {
  assert.equal(
    basicTradeSchema.safeParse({
      label: "LITUSDT", status: "WIN", rr: 5.6, notes: "CLOSED ON A PROFIT", direction: "SHORT",
    }).success,
    true,
  );
  // Empty RR is allowed (WAITING rows)
  assert.equal(
    basicTradeSchema.safeParse({ label: "AAVE", status: "WAITING", rr: null, direction: "LONG" }).success,
    true,
  );
  // Invalid status rejected
  assert.equal(basicTradeSchema.safeParse({ status: "MAYBE" }).success, false);
});

test("basic journal settings validate capital and copy", () => {
  assert.equal(
    basicJournalSettingsSchema.safeParse({
      capital: 250, lossPerTrade: "STRICTLY 3-4% LOSS per TRADE", slHitPerDay: "STRICTLY 3-5 SL HIT per DAY",
    }).success,
    true,
  );
  assert.equal(
    basicJournalSettingsSchema.safeParse({ capital: -5, lossPerTrade: "", slHitPerDay: "" }).success,
    false,
  );
});

// ---------- Live events ----------

test("live event requires a valid window", () => {
  assert.equal(
    liveEventSchema.safeParse({
      title: "Weekly Live", description: "", location: "", eventUrl: "",
      startsAt: "2026-07-20T12:00:00.000Z", endsAt: "2026-07-20T13:00:00.000Z",
    }).success,
    true,
  );
  // End before start is rejected
  assert.equal(
    liveEventSchema.safeParse({
      title: "Bad Window", startsAt: "2026-07-20T13:00:00.000Z", endsAt: "2026-07-20T12:00:00.000Z",
    }).success,
    false,
  );
  // Non-web URL rejected
  assert.equal(
    liveEventSchema.safeParse({
      title: "Bad URL", eventUrl: "javascript:alert(1)", startsAt: "2026-07-20T12:00:00.000Z",
    }).success,
    false,
  );
});
