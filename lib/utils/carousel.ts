export type SwipeDirection = "next" | "previous";

export const SWIPE_THRESHOLD_PX = 50;

/** Wraps an index into [0, length) so the carousel loops at both ends. */
export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

/** Indexes of the slides either side of `index`, without duplicates. */
export function neighbourIndexes(index: number, length: number): number[] {
  if (length <= 1) return [];
  const previous = wrapIndex(index - 1, length);
  const next = wrapIndex(index + 1, length);
  return previous === next ? [next] : [previous, next];
}

export type DotSize = "active" | "md" | "sm" | "xs" | "hidden";

export const DEFAULT_VISIBLE_DOTS = 11;
/** Fewer dots on phones so the row fits between the Previous/Next buttons. */
export const COMPACT_VISIBLE_DOTS = 7;
export const DOT_GAP_PX = 6;
/** Rendered width of each dot size; the dots are drawn from these values. */
export const DOT_WIDTH_PX: Record<DotSize, number> = {
  active: 24,
  md: 8,
  sm: 6,
  xs: 4,
  hidden: 4,
};

export const DOT_HEIGHT_PX: Record<DotSize, number> = {
  active: 8,
  md: 8,
  sm: 6,
  xs: 4,
  hidden: 4,
};

export interface DotWindow {
  /** One size per slide, in slide order. */
  sizes: DotSize[];
  /** How far the dot track shifts left so the window is in view, in px. */
  offset: number;
  /** Width of the visible window of dots, in px. */
  viewportWidth: number;
}

function dotSizeAt(i: number, index: number, start: number, end: number, total: number): DotSize {
  if (i === index) return "active";
  if (i < start || i > end) return "hidden";
  const moreBefore = start > 0;
  const moreAfter = end < total - 1;
  if ((i === start && moreBefore) || (i === end && moreAfter)) return "xs";
  if ((i === start + 1 && moreBefore) || (i === end - 1 && moreAfter)) return "sm";
  return "md";
}

/**
 * An "ellipsis" of dots: a window of `visible` dots centred on the active
 * slide, whose outer dots shrink when more slides lie beyond them.
 */
export function buildDotWindow(
  index: number,
  total: number,
  visible: number = DEFAULT_VISIBLE_DOTS
): DotWindow {
  if (total <= 0) return { sizes: [], offset: 0, viewportWidth: 0 };

  const count = Math.min(visible, total);
  const start = Math.max(0, Math.min(index - Math.floor(count / 2), total - count));
  const end = start + count - 1;
  const sizes = Array.from({ length: total }, (_, i) => dotSizeAt(i, index, start, end, total));

  const offset = sizes
    .slice(0, start)
    .reduce((sum, size) => sum + DOT_WIDTH_PX[size] + DOT_GAP_PX, 0);
  const windowSizes = sizes.slice(start, end + 1);
  const viewportWidth =
    windowSizes.reduce((sum, size) => sum + DOT_WIDTH_PX[size], 0) +
    DOT_GAP_PX * (windowSizes.length - 1);

  return { sizes, offset, viewportWidth };
}

/**
 * Reads a touch gesture as a carousel swipe. Mostly-vertical or short
 * gestures are scrolls or taps, not swipes.
 */
export function swipeDirection(
  deltaX: number,
  deltaY: number,
  threshold: number = SWIPE_THRESHOLD_PX
): SwipeDirection | null {
  if (Math.abs(deltaX) < threshold) return null;
  if (Math.abs(deltaX) <= Math.abs(deltaY)) return null;
  return deltaX < 0 ? "next" : "previous";
}
