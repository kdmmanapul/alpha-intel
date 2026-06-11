"use client";

import { useEffect, useMemo, useState } from "react";
import { FiGift, FiRefreshCw } from "react-icons/fi";
import GiveawayCard from "@/app/components/giveaways/GiveawayCard";
import type { GiveawayDetail } from "@/lib/types/giveaway";

type ListGiveaway = GiveawayDetail & { current_entry_status?: string | null };
const tabs: Array<{ id: "active" | "upcoming" | "past"; label: string }> = [{ id: "active", label: "Active" }, { id: "upcoming", label: "Upcoming" }, { id: "past", label: "Past" }];

export default function GiveawaysPage() {
  const [items, setItems] = useState<ListGiveaway[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("active");
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/giveaways", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to load giveaways");
      setItems(body);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to load giveaways"); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => items.filter((item) => tab === "past" ? ["ended", "cancelled"].includes(item.phase) : item.phase === tab), [items, tab]);
  return (
    <main className="min-h-screen bg-[#141614] px-5 py-8 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-[1240px]">
        <header className="mb-8 flex flex-col gap-4 border-b border-white/10 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-[#A2FE00]">Member rewards</p><h1 className="text-3xl font-bold text-white lg:text-4xl" style={{ fontFamily: "var(--font-space-grotesk)" }}>Giveaways</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#9CA3AF]">Complete the required tasks, submit your proof, and follow your entry status from one place.</p></div>
          <div className="flex h-10 rounded-md border border-white/10 bg-black/20 p-1">{tabs.map((item) => <button key={item.id} onClick={() => setTab(item.id)} className="min-w-20 rounded px-3 text-sm font-medium transition-colors" style={{ background: tab === item.id ? "#A2FE00" : "transparent", color: tab === item.id ? "#090B09" : "#9CA3AF" }}>{item.label}</button>)}</div>
        </header>
        {loading ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[1,2,3].map((item) => <div key={item} className="aspect-[4/3] animate-pulse rounded-lg bg-white/5" />)}</div> : error ? <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-red-400/20 bg-red-400/5 text-center"><p className="mb-4 text-red-300">{error}</p><button onClick={() => void load()} className="flex items-center gap-2 text-sm text-white"><FiRefreshCw /> Retry</button></div> : filtered.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{filtered.map((item) => <GiveawayCard key={item.id} giveaway={item} />)}</div> : <div className="flex min-h-72 flex-col items-center justify-center rounded-lg border border-dashed border-white/10 text-center"><FiGift className="mb-4 text-4xl text-[#595959]" /><h2 className="text-lg font-semibold text-white">No {tab} giveaways</h2><p className="mt-2 text-sm text-[#9CA3AF]">New member rewards will appear here.</p></div>}
      </div>
    </main>
  );
}
