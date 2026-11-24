import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  addDays,
  endOfDayExclusiveInstant,
  formatResolvedRange,
  getCustomRangeProblem,
  journalRangeSearchParams,
  parseJournalRange,
  resolveJournalRange,
  startOfDayInstant,
  todayInTimezone,
} from "../lib/utils/journalRange.ts";
import { parseTradeQuery } from "../lib/server/tradeQuery.ts";
import { isDiscordSnowflake } from "../lib/utils/discordSync.ts";
import { VERIFIED_DISCORD_ROLE_IDS, hasCoursesAccess } from "../lib/types/roles.ts";

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), "utf8").replace(/\r\n/g, "\n");
const GMT8 = "Etc/GMT-8";
// 2026-11-25 01:30 in GMT+8, still 2026-11-24 in UTC.
const NOW = new Date("2026-11-24T17:30:00Z");

// --- Discord role sync -------------------------------------------------------

test("Discord user ids are accepted by the sync (regression: /^d{17,20}$/ rejected every id)", () => {
  assert.equal(isDiscordSnowflake("1393229110251229304"), true);
  assert.equal(isDiscordSnowflake("80351110224678912"), true);
  assert.equal(isDiscordSnowflake("ddddddddddddddddd"), false);
  assert.equal(isDiscordSnowflake("123"), false);
  assert.equal(isDiscordSnowflake("1393229110251229304/../roles"), false);
});

test("MEXC Verified grants journal access and the database checks the same role", () => {
  const mexcVerified = "1393448464884699248";
  assert.ok(VERIFIED_DISCORD_ROLE_IDS.includes(mexcVerified));
  assert.equal(hasCoursesAccess("user", [mexcVerified]), true);
  assert.equal(hasCoursesAccess("user", ["1393231540770570493"]), false);
  assert.match(
    read("supabase/migrations/20260611120000_harden_application_security.sql"),
    new RegExp(`'${mexcVerified}' = ANY`),
  );
});

test("Sync Roles explains a member who is not in the Discord server", () => {
  const route = read("app/api/auth/discord-roles/route.ts");
  assert.match(route, /result === "not_member"/);
  assert.match(route, /isn't in the Alpha Intel Discord server/);
  const sync = read("lib/utils/discordSync.ts");
  assert.match(sync, /DISCORD_UNKNOWN_MEMBER = 10007/);
});

// --- Shared journal range ----------------------------------------------------

test("presets are whole days in the trade timezone, ending today", () => {
  assert.equal(todayInTimezone(GMT8, NOW), "2026-11-25");
  assert.deepEqual(resolveJournalRange({ preset: "7d" }, GMT8, NOW), { from: "2026-11-19", to: "2026-11-25" });
  assert.deepEqual(resolveJournalRange({ preset: "30d" }, GMT8, NOW), { from: "2026-10-27", to: "2026-11-25" });
  assert.deepEqual(resolveJournalRange({ preset: "60d" }, GMT8, NOW), { from: "2026-09-27", to: "2026-11-25" });
  assert.deepEqual(resolveJournalRange({ preset: "all" }, GMT8, NOW), { from: null, to: null });
  // The same instant is still Nov 24 in UTC.
  assert.deepEqual(resolveJournalRange({ preset: "7d" }, "Etc/UTC", NOW), { from: "2026-11-18", to: "2026-11-24" });
});

test("custom ranges are kept as chosen and validated", () => {
  assert.deepEqual(
    resolveJournalRange({ preset: "custom", from: "2026-11-01", to: "2026-11-15" }, GMT8, NOW),
    { from: "2026-11-01", to: "2026-11-15" },
  );
  assert.equal(getCustomRangeProblem("2026-11-01", "2026-11-15"), null);
  assert.equal(getCustomRangeProblem("2026-11-01", "2026-11-01"), null);
  assert.match(getCustomRangeProblem("2026-11-15", "2026-11-01"), /on or before/);
  assert.match(getCustomRangeProblem("2026-11-01", undefined), /start and an end/);
  assert.match(getCustomRangeProblem("2026-02-30", "2026-03-01"), /valid dates/);

  assert.deepEqual(parseJournalRange({ preset: "custom", from: "2026-11-15", to: "2026-11-01" }), { preset: "all" });
  assert.deepEqual(parseJournalRange({ preset: "bogus" }), { preset: "all" });
  assert.deepEqual(parseJournalRange({ preset: "30d", from: "x" }), { preset: "30d" });
});

test("day boundaries convert to the right UTC instants", () => {
  assert.equal(startOfDayInstant("2026-11-25", GMT8), "2026-11-24T16:00:00.000Z");
  assert.equal(endOfDayExclusiveInstant("2026-11-25", GMT8), "2026-11-25T16:00:00.000Z");
  assert.equal(startOfDayInstant("2026-11-25", "Etc/GMT+5"), "2026-11-25T05:00:00.000Z");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
});

test("Trades and Dashboard send identical range parameters to the server", () => {
  const params = journalRangeSearchParams({ preset: "7d" }, GMT8, NOW);
  assert.equal(params.toString(), "dateFrom=2026-11-19&dateTo=2026-11-25&tz=Etc%2FGMT-8");

  const parsed = parseTradeQuery(params, NOW);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.filters.fromInstant, "2026-11-18T16:00:00.000Z");
  assert.equal(parsed.filters.toInstantExclusive, "2026-11-25T16:00:00.000Z");

  // The legacy ?period=7d resolves to exactly the same window.
  const legacy = parseTradeQuery(new URLSearchParams({ period: "7d", tz: GMT8 }), NOW);
  assert.equal(legacy.filters.fromInstant, parsed.filters.fromInstant);
  assert.equal(legacy.filters.toInstantExclusive, parsed.filters.toInstantExclusive);
});

test("the server rejects bad ranges and ignores unknown timezones", () => {
  assert.equal(parseTradeQuery(new URLSearchParams({ dateFrom: "2026-13-01" })).ok, false);
  assert.equal(parseTradeQuery(new URLSearchParams({ dateFrom: "2026-11-10", dateTo: "2026-11-01" })).ok, false);
  const fallback = parseTradeQuery(new URLSearchParams({ dateFrom: "2026-11-25", tz: "Mars/Olympus" }));
  assert.equal(fallback.filters.timezone, GMT8);
  assert.equal(fallback.filters.fromInstant, "2026-11-24T16:00:00.000Z");
  const all = parseTradeQuery(new URLSearchParams());
  assert.equal(all.filters.fromInstant, null);
  assert.equal(all.filters.toInstantExclusive, null);
});

test("range labels read naturally", () => {
  assert.equal(formatResolvedRange({ from: "2026-11-19", to: "2026-11-25" }), "Nov 19 – Nov 25, 2026");
  assert.equal(formatResolvedRange({ from: "2025-12-20", to: "2026-01-05" }), "Dec 20, 2025 – Jan 5, 2026");
  assert.equal(formatResolvedRange({ from: "2026-11-25", to: "2026-11-25" }), "Nov 25, 2026");
  assert.equal(formatResolvedRange({ from: null, to: null }), null);
});

test("all three trade endpoints use the shared filter, and the summary strip follows the list", () => {
  for (const route of ["app/api/trades/route.ts", "app/api/trades/stats/route.ts", "app/api/trades/analytics/route.ts"]) {
    const source = read(route);
    assert.match(source, /parseTradeQuery\(/, route);
    assert.match(source, /applyTradeFilters\(/, route);
    assert.doesNotMatch(source, /getDateFilterFromPeriod/, route);
  }
  const analytics = read("app/api/trades/analytics/route.ts");
  assert.match(analytics, /dayKeyInTimezone\(trade\.time_of_trade, timezone\)/);
  assert.doesNotMatch(analytics, /time_of_trade\.split\('T'\)/);

  const hook = read("lib/hooks/useTrades.ts");
  assert.match(hook, /\/api\/trades\/stats\?\$\{filterQueryString\}/);

  for (const page of ["app/trades/page.tsx", "app/trades/dashboard/page.tsx"]) {
    assert.match(read(page), /useJournalRange\(\)/, page);
    assert.match(read(page), /<JournalRangeFilter/, page);
  }
});
