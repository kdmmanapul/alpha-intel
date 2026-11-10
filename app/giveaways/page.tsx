"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FiGift, FiRefreshCw } from "react-icons/fi";
import GiveawayCard from "@/app/components/giveaways/GiveawayCard";
import { GIVEAWAY_SPONSOR_DISCLAIMER } from "@/app/components/giveaways/GiveawayOfficialRules";
import type { GiveawayDetail } from "@/lib/types/giveaway";

type ListGiveaway = GiveawayDetail & { current_entry_status?: string | null };

const TABS: Array<{ id: "active" | "upcoming" | "past"; label: string }> = [
  { id: "active", label: "Open" },
  { id: "upcoming", label: "Soon" },
  { id: "past", label: "Closed" },
];

export default function GiveawaysPage() {
  const [items, setItems] = useState<ListGiveaway[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("active");
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/giveaways", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to load giveaways");
      setItems(body);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load giveaways");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(
    () =>
      items.filter((item) =>
        tab === "past" ? ["ended", "cancelled"].includes(item.phase) : item.phase === tab,
      ),
    [items, tab],
  );

  return (
    <main className="min-h-screen bg-[var(--color-bg-base)] px-4 py-7 text-[var(--ticket-ink)] lg:px-8 lg:py-10">
      <div className="mx-auto max-w-[1240px]">
        <header className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="ticket-eyebrow mb-2">Admit one · per ticket</p>
            <h1 className="ticket-display text-[38px] font-bold leading-[0.95] tracking-[-0.01em] lg:text-[52px]">
              Giveaways
            </h1>
            <p className="ticket-body mt-2.5 max-w-xl text-[14px] leading-relaxed text-[var(--ticket-ink-soft)]">
              Clear the required tasks for your entry, then stack extra tickets by
              engaging with our posts. More tickets, better odds.
            </p>
          </div>

          <div className="flex shrink-0 gap-px overflow-hidden rounded-[5px] border border-[var(--ticket-rule)] bg-[var(--ticket-rule)]">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={`ticket-data h-10 min-w-[76px] px-3 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                  tab === item.id
                    ? "bg-[var(--ticket-value)] text-[#0D0F0A]"
                    : "bg-[var(--ticket-stock)] text-[var(--ticket-ink-faint)] hover:text-[var(--ticket-ink)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="aspect-[4/3] animate-pulse rounded-[var(--ticket-radius)] bg-[var(--ticket-stock)]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-[var(--ticket-radius)] border border-[rgba(248,113,113,0.25)] bg-[rgba(248,113,113,0.05)] text-center">
            <p className="ticket-body mb-4 text-[14px] text-[var(--ticket-void)]">{error}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="ticket-data flex items-center gap-2 text-[12px] uppercase tracking-[0.12em] text-[var(--ticket-ink)]"
            >
              <FiRefreshCw aria-hidden="true" /> Try again
            </button>
          </div>
        ) : filtered.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <GiveawayCard key={item.id} giveaway={item} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-[var(--ticket-radius)] border border-dashed border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)]/40 text-center">
            <FiGift className="mb-4 text-[28px] text-[var(--ticket-ink-faint)]" aria-hidden="true" />
            <h2 className="ticket-display text-[21px] font-semibold text-[var(--ticket-ink)]">
              Nothing {tab === "past" ? "closed" : tab === "upcoming" ? "scheduled" : "open"} right now
            </h2>
            <p className="ticket-body mt-2 text-[13px] text-[var(--ticket-ink-faint)]">
              New giveaways are printed here as they go live.
            </p>
          </div>
        )}

        <p className="ticket-body mx-auto mt-10 max-w-3xl text-center text-[11px] leading-relaxed text-[var(--ticket-ink-faint)]">
          {GIVEAWAY_SPONSOR_DISCLAIMER} Each giveaway is governed by the official rules on its page
          and our{" "}
          <Link href="/terms-of-use#giveaways" className="text-[var(--ticket-value)] hover:underline">
            Terms of Use
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
