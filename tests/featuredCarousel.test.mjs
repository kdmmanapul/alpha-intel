import assert from "node:assert/strict";
import test from "node:test";

import {
  buildDotWindow,
  COMPACT_VISIBLE_DOTS,
  DEFAULT_VISIBLE_DOTS,
  neighbourIndexes,
  swipeDirection,
  wrapIndex,
} from "../lib/utils/carousel.ts";

test("wrapIndex loops past both ends", () => {
  assert.equal(wrapIndex(0, 74), 0);
  assert.equal(wrapIndex(74, 74), 0);
  assert.equal(wrapIndex(-1, 74), 73);
  assert.equal(wrapIndex(150, 74), 2);
  assert.equal(wrapIndex(3, 0), 0);
});

test("neighbourIndexes returns the wrapped previous and next slides", () => {
  assert.deepEqual(neighbourIndexes(0, 74), [73, 1]);
  assert.deepEqual(neighbourIndexes(73, 74), [72, 0]);
  assert.deepEqual(neighbourIndexes(0, 2), [1]);
  assert.deepEqual(neighbourIndexes(0, 1), []);
  assert.deepEqual(neighbourIndexes(0, 0), []);
});

test("swipeDirection ignores taps and vertical scrolls", () => {
  assert.equal(swipeDirection(-80, 10), "next");
  assert.equal(swipeDirection(80, -10), "previous");
  assert.equal(swipeDirection(-30, 0), null);
  assert.equal(swipeDirection(-60, 90), null);
  assert.equal(swipeDirection(-60, 60), null);
});

test("buildDotWindow shrinks the edge dots only when more slides lie beyond (7 dots)", () => {
  const first = buildDotWindow(0, 74, COMPACT_VISIBLE_DOTS);
  assert.deepEqual(first.sizes.slice(0, 8), ["active", "md", "md", "md", "md", "sm", "xs", "hidden"]);
  assert.equal(first.offset, 0);
  assert.equal(first.viewportWidth, 24 + 8 * 4 + 6 + 4 + 6 * 6);

  const middle = buildDotWindow(10, 74, COMPACT_VISIBLE_DOTS);
  assert.deepEqual(middle.sizes.slice(6, 15), [
    "hidden", "xs", "sm", "md", "active", "md", "sm", "xs", "hidden",
  ]);
  assert.equal(middle.offset, 7 * (4 + 6));
  assert.equal(middle.viewportWidth, 4 + 6 + 8 + 24 + 8 + 6 + 4 + 6 * 6);

  const last = buildDotWindow(73, 74, COMPACT_VISIBLE_DOTS);
  assert.deepEqual(last.sizes.slice(66), ["hidden", "xs", "sm", "md", "md", "md", "md", "active"]);
  assert.equal(last.offset, 67 * (4 + 6));
  assert.equal(last.sizes.length, 74);
});

test("buildDotWindow shows 11 dots by default", () => {
  assert.equal(DEFAULT_VISIBLE_DOTS, 11);

  const first = buildDotWindow(0, 74);
  assert.deepEqual(first.sizes.slice(0, 12), [
    "active", "md", "md", "md", "md", "md", "md", "md", "md", "sm", "xs", "hidden",
  ]);
  assert.equal(first.offset, 0);
  assert.equal(first.viewportWidth, 24 + 8 * 8 + 6 + 4 + 6 * 10);

  const middle = buildDotWindow(10, 74);
  assert.deepEqual(middle.sizes.slice(4, 17), [
    "hidden", "xs", "sm", "md", "md", "md", "active", "md", "md", "md", "sm", "xs", "hidden",
  ]);
  assert.equal(middle.offset, 5 * (4 + 6));
  assert.equal(middle.viewportWidth, 4 + 6 + 8 * 6 + 24 + 6 + 4 + 6 * 10);

  const last = buildDotWindow(73, 74);
  assert.deepEqual(last.sizes.slice(62), [
    "hidden", "xs", "sm", "md", "md", "md", "md", "md", "md", "md", "md", "active",
  ]);
  assert.equal(last.offset, 63 * (4 + 6));
});

test("buildDotWindow shows every dot at full size when they all fit", () => {
  const few = buildDotWindow(1, 3);
  assert.deepEqual(few.sizes, ["md", "active", "md"]);
  assert.equal(few.offset, 0);
  assert.equal(few.viewportWidth, 8 + 24 + 8 + 6 * 2);
  assert.deepEqual(buildDotWindow(0, 0), { sizes: [], offset: 0, viewportWidth: 0 });
});
