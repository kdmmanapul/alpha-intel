"use client";

import { useCallback, useEffect, useState } from "react";
import { getTradeTimezone, setTradeTimezone } from "@/lib/utils/timezone";

/**
 * Device-wide trade timezone preference (defaults to GMT+8).
 * All consumers stay in sync via the trade-timezone-change event.
 */
export function useTradeTimezone() {
  // getTradeTimezone is SSR-safe (falls back to the default before hydration)
  const [timezone, setTimezoneState] = useState(() => getTradeTimezone());

  useEffect(() => {
    setTimezoneState(getTradeTimezone());

    const handler = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail) setTimezoneState(detail);
    };
    window.addEventListener("trade-timezone-change", handler);
    return () => window.removeEventListener("trade-timezone-change", handler);
  }, []);

  const setTimezone = useCallback((next: string) => {
    setTradeTimezone(next);
    setTimezoneState(next);
  }, []);

  return { timezone, setTimezone };
}
