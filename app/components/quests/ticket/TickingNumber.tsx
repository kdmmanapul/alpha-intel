"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * A number that counts to its new value rather than snapping.
 * Set in tabular numerals so the digits do not jitter sideways while it runs —
 * which is the whole reason the type system carries a real mono face.
 */
export default function TickingNumber({
  value,
  durationMs = 620,
  className = "",
}: {
  value: number;
  durationMs?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(value);
  const previous = useRef(value);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const from = previous.current;
    previous.current = value;

    if (reduceMotion || from === value) {
      setShown(value);
      return;
    }

    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      // Ease out so the number decelerates into place instead of stopping dead.
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(Math.round(from + (value - from) * eased));
      if (progress < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);

    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [value, durationMs, reduceMotion]);

  return <span className={`ticket-data ${className}`}>{shown.toLocaleString()}</span>;
}
