"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { hapticSuccess } from "@/lib/native/haptics";

interface Flight {
  id: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

interface TicketStackValue {
  /** Register the element a torn stub should fly into. */
  registerTarget: (node: HTMLElement | null) => void;
  /** Tear a stub off and send it to the stack. */
  tearTicket: (origin: DOMRect | null) => void;
}

const TicketStackContext = createContext<TicketStackValue | null>(null);

export function useTicketStack() {
  const value = useContext(TicketStackContext);
  if (!value) {
    throw new Error("useTicketStack must be used inside a TicketStackProvider");
  }
  return value;
}

/**
 * The signature moment: a stub tears along its perforation and flies into the
 * ticket stack. This is the one place the surface spends its boldness, so
 * everything else stays functional.
 */
export default function TicketStackProvider({ children }: { children: ReactNode }) {
  const targetRef = useRef<HTMLElement | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const nextId = useRef(0);
  const reduceMotion = useReducedMotion();

  const registerTarget = useCallback((node: HTMLElement | null) => {
    targetRef.current = node;
  }, []);

  const tearTicket = useCallback(
    (origin: DOMRect | null) => {
      // The tear is felt on native even when the flight is skipped.
      hapticSuccess();
      // With reduced motion the ticket still lands, it just does not fly there.
      if (reduceMotion || !origin || !targetRef.current) return;

      const target = targetRef.current.getBoundingClientRect();
      const id = nextId.current++;
      setFlights((current) => [
        ...current,
        {
          id,
          from: { x: origin.right - 40, y: origin.top + origin.height / 2 },
          to: { x: target.left + target.width / 2, y: target.top + target.height / 2 },
        },
      ]);
      window.setTimeout(() => {
        setFlights((current) => current.filter((flight) => flight.id !== id));
      }, 900);
    },
    [reduceMotion],
  );

  const value = useMemo(() => ({ registerTarget, tearTicket }), [registerTarget, tearTicket]);

  return (
    <TicketStackContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden="true">
        <AnimatePresence>
          {flights.map((flight) => (
            <motion.span
              key={flight.id}
              className="ticket-data absolute flex h-7 w-12 items-center justify-center rounded-[3px] border border-[var(--ticket-edge-strong)] bg-[var(--ticket-stock-sunken)] text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--ticket-value)]"
              initial={{
                left: flight.from.x,
                top: flight.from.y,
                opacity: 0,
                scale: 0.7,
                rotate: -8,
              }}
              animate={{
                left: [flight.from.x, flight.from.x + 18, flight.to.x],
                top: [flight.from.y, flight.from.y - 34, flight.to.y],
                opacity: [0, 1, 1, 0],
                scale: [0.7, 1, 0.55],
                rotate: [-8, 6, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.78, ease: [0.22, 0.72, 0.24, 1], times: [0, 0.28, 1] }}
            >
              +1
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </TicketStackContext.Provider>
  );
}
