"use client";

import { useEffect, useMemo, useState } from "react";
import { useTradeTimezone } from "@/lib/hooks/useTradeTimezone";
import { formatTradeTime, timezoneLabel } from "@/lib/utils/timezone";
import type { LiveEvent } from "@/lib/validations/liveEvent";

function isLive(event: LiveEvent): boolean {
  const now = Date.now();
  const start = new Date(event.startsAt).getTime();
  const end = event.endsAt ? new Date(event.endsAt).getTime() : start + 2 * 60 * 60 * 1000;
  return now >= start && now <= end;
}

export default function EventsPage() {
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { timezone } = useTradeTimezone();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/events?scope=upcoming");
        if (!response.ok) {
          const data = await response.json().catch(() => null);
          throw new Error(data?.error || "Failed to load events");
        }
        const data = await response.json();
        if (!cancelled) setEvents(data.events ?? []);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load events");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Group events by their day (in the selected timezone)
  const grouped = useMemo(() => {
    const groups = new Map<string, LiveEvent[]>();
    for (const event of events) {
      const key = formatTradeTime(event.startsAt, timezone).split(",").slice(0, 2).join(",");
      const list = groups.get(key) ?? [];
      list.push(event);
      groups.set(key, list);
    }
    return Array.from(groups.entries());
  }, [events, timezone]);

  return (
    <div className="min-h-screen px-4 lg:px-6 py-6 pb-24 lg:pb-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white font-space-grotesk">Live Events</h1>
        <p className="text-sm text-gray-400 font-space-grotesk mt-1">
          Upcoming scheduled live sessions and events · times shown in {timezoneLabel(timezone)}
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200 mb-6">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="animate-pulse space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 bg-white/5 rounded-xl" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
            style={{
              background: "rgba(132, 204, 22, 0.1)",
              border: "1px solid rgba(132, 204, 22, 0.2)",
            }}
          >
            <svg className="w-10 h-10 text-lime-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-white font-space-grotesk mb-2">
            No Upcoming Events
          </h2>
          <p className="text-gray-400 font-space-grotesk max-w-sm">
            There are no scheduled live events right now. Check back soon.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(([day, dayEvents]) => (
            <div key={day}>
              <h2 className="text-sm font-semibold text-gray-400 font-space-grotesk uppercase tracking-wider mb-3">
                {day}
              </h2>
              <div className="space-y-3">
                {dayEvents.map((event) => {
                  const live = isLive(event);
                  return (
                    <div
                      key={event.id}
                      className="rounded-xl p-4"
                      style={{
                        background: "rgba(255, 255, 255, 0.05)",
                        border: live
                          ? "1px solid rgba(239, 68, 68, 0.4)"
                          : "1px solid rgba(255, 255, 255, 0.08)",
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h3 className="text-base font-semibold text-white font-space-grotesk">
                              {event.title}
                            </h3>
                            {live && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold font-space-grotesk bg-red-500/20 text-red-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                                LIVE NOW
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-lime-400 font-space-grotesk mb-2">
                            {formatTradeTime(event.startsAt, timezone)}
                            {event.endsAt && ` – ${formatTradeTime(event.endsAt, timezone)}`}
                          </p>
                          {event.description && (
                            <p className="text-sm text-gray-400 font-space-grotesk mb-2 whitespace-pre-line">
                              {event.description}
                            </p>
                          )}
                          {event.location && (
                            <p className="text-xs text-gray-500 font-space-grotesk">
                              📍 {event.location}
                            </p>
                          )}
                        </div>
                        {event.eventUrl && (
                          <a
                            href={event.eventUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 self-start flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-[#090B09]"
                            style={{ background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)" }}
                          >
                            {live ? "Join" : "Details"}
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
