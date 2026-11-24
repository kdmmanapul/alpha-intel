"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTradeTimezone } from "@/lib/hooks/useTradeTimezone";
import {
  DEFAULT_JOURNAL_RANGE,
  parseJournalRange,
  resolveJournalRange,
  type JournalRange,
} from "@/lib/utils/journalRange";

const STORAGE_KEY = "alpha-intel:journal-range";
const CHANGE_EVENT = "journal-range-change";

function readStoredRange(): JournalRange {
  if (typeof window === "undefined") return DEFAULT_JOURNAL_RANGE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? parseJournalRange(JSON.parse(raw)) : DEFAULT_JOURNAL_RANGE;
  } catch {
    return DEFAULT_JOURNAL_RANGE;
  }
}

/**
 * The date range shared by the Trades list and the Dashboard. Changing it on
 * one screen changes it on the other (it persists on the device), so both
 * always show the same set of trades.
 */
export function useJournalRange() {
  const { timezone } = useTradeTimezone();
  const [range, setRangeState] = useState<JournalRange>(DEFAULT_JOURNAL_RANGE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setRangeState(readStoredRange());
    setReady(true);

    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<JournalRange>).detail;
      if (detail) setRangeState(parseJournalRange(detail));
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setRangeState(readStoredRange());
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setRange = useCallback((next: JournalRange) => {
    const valid = parseJournalRange(next);
    setRangeState(valid);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(valid));
    } catch {
      // Storage can be unavailable (private mode); the range still applies for this page.
    }
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: valid }));
  }, []);

  // Recomputed each render so "7 Days" rolls over at midnight in the member's timezone.
  const resolved = resolveJournalRange(range, timezone);
  const { from, to } = resolved;

  const stableResolved = useMemo(() => ({ from, to }), [from, to]);

  return {
    range,
    setRange,
    timezone,
    resolved: stableResolved,
    /** False until the stored range has been read, so screens don't fetch twice. */
    ready,
  };
}
