import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { articleSchema } from "../lib/validations/article.ts";
import { courseSchema } from "../lib/validations/course.ts";
import { giveawayFormSchema } from "../lib/validations/giveaway.ts";
import { kolPartnerSchema } from "../lib/validations/kolPartner.ts";
import { propertySchema } from "../lib/validations/property.ts";
import { tradeSchema } from "../lib/validations/trade.ts";
import { getSafeRedirectPath } from "../lib/server/redirects.ts";

test("OAuth redirects stay on local application paths", () => {
  assert.equal(getSafeRedirectPath("/daily-quests?tab=rewards"), "/daily-quests?tab=rewards");
  assert.equal(getSafeRedirectPath("https://attacker.example"), "/");
  assert.equal(getSafeRedirectPath("//attacker.example"), "/");
  assert.equal(getSafeRedirectPath("javascript:alert(1)"), "/");
});

test("admin content URLs reject executable and non-web protocols", () => {
  const unsafeUrls = ["javascript:alert(1)", "data:text/html,test", "ftp://example.com/file"];
  for (const image_url of unsafeUrls) {
    assert.equal(articleSchema.safeParse({ title: "Article", content: "Body", image_url, status: "draft" }).success, false);
    assert.equal(kolPartnerSchema.safeParse({ name: "Partner", type: "partner", image_url }).success, false);
  }
});

test("property validation matches the production property model", () => {
  const property = {
    title: "Secure condo",
    description: "A complete listing",
    property_type: "condo",
    status: "published",
    is_featured: false,
    price: 5_000_000,
    price_type: "for_sale",
    address: "Makati",
    city: "Makati",
    bedrooms: 2,
    bathrooms: 2,
    floor_area: 60,
    lot_area: 0,
    amenities: ["Security"],
    images: [{ url: "https://example.com/unit.jpg", is_primary: true }],
  };
  assert.equal(propertySchema.safeParse(property).success, true);
  assert.equal(propertySchema.safeParse({ ...property, virtual_tour_url: "javascript:alert(1)" }).success, false);
});

test("trade input rejects unbounded leverage", () => {
  const trade = {
    reasonForEntry: "Setup",
    token: "BTC",
    timeOfTrade: "2026-06-11T08:00:00.000Z",
    amountCostMargin: 100,
    typeOfTrade: "Long",
    entryPrice: 100,
    exitPrice: 110,
    leverage: 10001,
    caller: "Self",
  };
  assert.equal(tradeSchema.safeParse(trade).success, false);
  // Custom leverage up to 10000x is accepted (e.g. 500x, 1000x)
  assert.equal(tradeSchema.safeParse({ ...trade, leverage: 500 }).success, true);
  assert.equal(tradeSchema.safeParse({ ...trade, leverage: 1000 }).success, true);
  assert.equal(tradeSchema.safeParse({ ...trade, leverage: 10000 }).success, true);
  // Sub-1x and fractional leverage are still rejected
  assert.equal(tradeSchema.safeParse({ ...trade, leverage: 0 }).success, false);
  assert.equal(tradeSchema.safeParse({ ...trade, leverage: 1.5 }).success, false);
});

test("trade input allows an open position with no exit price", () => {
  const openTrade = {
    reasonForEntry: "Still running",
    token: "BTC",
    timeOfTrade: "2026-06-11T08:00:00.000Z",
    amountCostMargin: 100,
    typeOfTrade: "Long",
    entryPrice: 100,
    exitPrice: null,
    leverage: 20,
    caller: "Self",
  };
  assert.equal(tradeSchema.safeParse(openTrade).success, true);
  // Omitting exitPrice entirely is also valid
  const { exitPrice: _omit, ...withoutExit } = openTrade;
  assert.equal(tradeSchema.safeParse(withoutExit).success, true);
  // A negative exit price is still rejected
  assert.equal(tradeSchema.safeParse({ ...openTrade, exitPrice: -5 }).success, false);
});

test("course and giveaway URLs require HTTP or HTTPS", () => {
  const course = { title: "Course", description: "Description", instructor: "Alpha Intel", category: "Trading", level: "Beginner", status: "draft", video_url: "https://example.com/video.mp4" };
  assert.equal(courseSchema.safeParse(course).success, true);
  assert.equal(courseSchema.safeParse({ ...course, video_url: "file:///private/video.mp4" }).success, false);

  const giveaway = { title: "Giveaway", description: "Complete giveaway details", rules: "", eligibility_copy: "", claim_instructions: "", cover_image_url: "https://example.com/cover.png", status: "draft", starts_at: "2026-06-12T00:00:00.000Z", ends_at: "2026-06-13T00:00:00.000Z", prizes: [{ title: "Prize", description: "", quantity: 1, sort_order: 0 }], tasks: [{ title: "Visit", instructions: "Open the page", action_url: "https://example.com", proof_label: null, requires_review: false, sort_order: 0 }] };
  assert.equal(giveawayFormSchema.safeParse(giveaway).success, true);
  assert.equal(giveawayFormSchema.safeParse({ ...giveaway, cover_image_url: "javascript:alert(1)" }).success, false);
});

test("service worker excludes authenticated APIs from caching", async () => {
  const serviceWorker = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(serviceWorker, /url\.pathname\.startsWith\("\/api\/"\)/);
  assert.match(serviceWorker, /request\.mode === "navigate"/);
  assert.doesNotMatch(serviceWorker, /alpha-intel-v1/);
});

test("database hardening removes direct feature-state writes", async () => {
  const migration = await readFile(new URL("../supabase/migrations/20260611120000_harden_application_security.sql", import.meta.url), "utf8");
  assert.match(migration, /REVOKE INSERT, UPDATE, DELETE ON public\.quest_submissions FROM anon, authenticated/);
  assert.match(migration, /REVOKE INSERT, UPDATE, DELETE ON public\.giveaway_entries FROM anon, authenticated/);
  assert.match(migration, /REVOKE SELECT ON public\.quest_rewards FROM anon, authenticated/);
  assert.match(migration, /REVOKE SELECT ON public\.giveaways FROM anon, authenticated/);
});
