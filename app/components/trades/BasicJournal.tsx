"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BASIC_TRADE_STATUSES,
  type BasicTrade,
  type BasicTradeStatus,
  type BasicTradeDirection,
  type BasicJournalSettings,
} from "@/lib/validations/basicJournal";

const STATUS_STYLES: Record<BasicTradeStatus, string> = {
  WIN: "bg-green-700 text-white",
  LOSS: "bg-red-700 text-white",
  WAITING: "bg-yellow-400 text-black",
  BREAKEVEN: "bg-gray-500 text-white",
};

const inputClass =
  "w-full bg-transparent px-2 py-2 text-sm text-white font-space-grotesk focus:outline-none focus:bg-white/5 rounded";

export default function BasicJournal() {
  const [entries, setEntries] = useState<BasicTrade[]>([]);
  const [settings, setSettings] = useState<BasicJournalSettings>({
    capital: 0,
    lossPerTrade: "",
    slHitPerDay: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const settingsLoaded = useRef(false);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [entriesRes, settingsRes] = await Promise.all([
        fetch("/api/basic-trades"),
        fetch("/api/basic-trades/settings"),
      ]);
      if (!entriesRes.ok) {
        const data = await entriesRes.json().catch(() => null);
        throw new Error(data?.error || "Failed to load journal");
      }
      const entriesData = await entriesRes.json();
      setEntries(entriesData.entries ?? []);
      if (settingsRes.ok) {
        setSettings(await settingsRes.json());
        settingsLoaded.current = true;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load journal");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const saveSettings = useCallback(async (next: BasicJournalSettings) => {
    try {
      await fetch("/api/basic-trades/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
    } catch {
      // keep local state; next save retries
    }
  }, []);

  const addRow = useCallback(async () => {
    setIsAdding(true);
    try {
      const response = await fetch("/api/basic-trades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: "",
          status: "WAITING",
          rr: null,
          notes: "",
          direction: "",
        }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Failed to add row");
      }
      const created: BasicTrade = await response.json();
      setEntries((prev) => [...prev, created]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add row");
    } finally {
      setIsAdding(false);
    }
  }, []);

  const patchRow = useCallback(
    async (id: string, updates: Partial<BasicTrade>) => {
      setEntries((prev) =>
        prev.map((entry) => (entry.id === id ? { ...entry, ...updates } : entry))
      );
      try {
        const response = await fetch(`/api/basic-trades/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        if (!response.ok) {
          const data = await response.json().catch(() => null);
          throw new Error(data?.error || "Failed to save");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save");
      }
    },
    []
  );

  const deleteRow = useCallback(async (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
    try {
      await fetch(`/api/basic-trades/${id}`, { method: "DELETE" });
    } catch {
      // row already removed locally; reload on next mount reconciles
    }
  }, []);

  const totalRR = entries.reduce((sum, entry) => sum + (entry.rr ?? 0), 0);
  const wins = entries.filter((entry) => entry.status === "WIN").length;
  const losses = entries.filter((entry) => entry.status === "LOSS").length;

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-3 mt-6">
        <div className="h-24 bg-white/5 rounded-xl" />
        <div className="h-64 bg-white/5 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {error && (
        <div className="rounded-md border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-300 hover:text-red-100">
            ✕
          </button>
        </div>
      )}

      {/* Settings header (Capital / Loss per trade / SL per day) */}
      <div
        className="rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4"
        style={{
          background: "rgba(255, 255, 255, 0.05)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <div>
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk mb-1">
            Capital
          </label>
          <div className="flex items-center gap-1">
            <span className="text-sm text-gray-400 font-space-grotesk">$</span>
            <input
              type="number"
              step="any"
              value={settings.capital || ""}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, capital: Number(e.target.value) || 0 }))
              }
              onBlur={() => saveSettings({ ...settings })}
              placeholder="250"
              className="w-full px-3 py-2 rounded-lg text-sm text-white font-space-grotesk bg-white/10 border border-white/10 focus:outline-none focus:border-lime-500/40"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk mb-1">
            Allowable Loss per Trade
          </label>
          <input
            value={settings.lossPerTrade}
            onChange={(e) => setSettings((prev) => ({ ...prev, lossPerTrade: e.target.value }))}
            onBlur={() => saveSettings({ ...settings })}
            placeholder="STRICTLY 3-4% LOSS per TRADE"
            className="w-full px-3 py-2 rounded-lg text-sm text-white font-space-grotesk bg-white/10 border border-white/10 focus:outline-none focus:border-lime-500/40"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk mb-1">
            Allowable SL Hit per Day
          </label>
          <input
            value={settings.slHitPerDay}
            onChange={(e) => setSettings((prev) => ({ ...prev, slHitPerDay: e.target.value }))}
            onBlur={() => saveSettings({ ...settings })}
            placeholder="STRICTLY 3-5 SL HIT per DAY"
            className="w-full px-3 py-2 rounded-lg text-sm text-white font-space-grotesk bg-white/10 border border-white/10 focus:outline-none focus:border-lime-500/40"
          />
        </div>
      </div>

      {/* Summary strip */}
      <div className="flex flex-wrap items-center gap-4 text-sm font-space-grotesk">
        <span className="text-gray-400">
          Entries: <span className="text-white font-semibold">{entries.length}</span>
        </span>
        <span className="text-gray-400">
          Wins: <span className="text-lime-400 font-semibold">{wins}</span>
        </span>
        <span className="text-gray-400">
          Losses: <span className="text-red-400 font-semibold">{losses}</span>
        </span>
        <span className="text-gray-400">
          Total RR:{" "}
          <span className={`font-semibold ${totalRR >= 0 ? "text-lime-400" : "text-red-400"}`}>
            {totalRR >= 0 ? "+" : ""}
            {totalRR.toFixed(2)} RR
          </span>
        </span>
      </div>

      {/* Sheet-style table */}
      <div className="w-full overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr style={{ background: "rgba(46, 92, 61, 0.9)" }}>
              {["#", "SAMPLE", "STATUS", "RR GAIN OR LOSS", "NOTES", "CONFLUENCE", ""].map(
                (label, i) => (
                  <th
                    key={i}
                    className="px-3 py-2.5 text-left text-xs font-semibold text-white font-space-grotesk tracking-wider whitespace-nowrap"
                  >
                    {label}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-gray-400 font-space-grotesk">
                  No entries yet. Add your first position below.
                </td>
              </tr>
            ) : (
              entries.map((entry, index) => (
                <tr key={entry.id} className="border-t border-white/10 hover:bg-white/[0.03]">
                  <td className="px-3 py-1.5 text-sm text-gray-500 font-space-grotesk w-10">
                    {index + 1}
                  </td>
                  <td className="px-1 py-1.5 min-w-[130px]">
                    <input
                      defaultValue={entry.label}
                      placeholder={`Position ${index + 1}`}
                      onBlur={(e) => {
                        const value = e.target.value.slice(0, 100);
                        if (value !== entry.label) patchRow(entry.id, { label: value });
                      }}
                      className={`${inputClass} font-semibold`}
                    />
                  </td>
                  <td className="px-1 py-1.5 w-[130px]">
                    <select
                      value={entry.status}
                      onChange={(e) =>
                        patchRow(entry.id, { status: e.target.value as BasicTradeStatus })
                      }
                      className={`px-2 py-1 rounded-full text-xs font-bold font-space-grotesk focus:outline-none cursor-pointer ${STATUS_STYLES[entry.status]}`}
                    >
                      {BASIC_TRADE_STATUSES.map((status) => (
                        <option key={status} value={status} className="bg-[#141614] text-white">
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-1 py-1.5 w-[140px]">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="any"
                        defaultValue={entry.rr ?? ""}
                        placeholder="0"
                        onBlur={(e) => {
                          const raw = e.target.value;
                          const value = raw === "" ? null : Number(raw);
                          if (value !== entry.rr && (value === null || Number.isFinite(value))) {
                            patchRow(entry.id, { rr: value });
                          }
                        }}
                        className={`${inputClass} w-20 ${
                          (entry.rr ?? 0) > 0
                            ? "text-lime-400"
                            : (entry.rr ?? 0) < 0
                            ? "text-red-400"
                            : ""
                        }`}
                      />
                      <span className="text-xs text-gray-500 font-space-grotesk">RR</span>
                    </div>
                  </td>
                  <td className="px-1 py-1.5 min-w-[180px]">
                    <input
                      defaultValue={entry.notes}
                      placeholder="Notes..."
                      onBlur={(e) => {
                        const value = e.target.value.slice(0, 500);
                        if (value !== entry.notes) patchRow(entry.id, { notes: value });
                      }}
                      className={inputClass}
                    />
                  </td>
                  <td className="px-1 py-1.5 w-[110px]">
                    <select
                      value={entry.direction}
                      onChange={(e) =>
                        patchRow(entry.id, {
                          direction: e.target.value as BasicTradeDirection,
                        })
                      }
                      className={`${inputClass} cursor-pointer ${
                        entry.direction === "LONG"
                          ? "text-lime-400"
                          : entry.direction === "SHORT"
                          ? "text-red-400"
                          : "text-gray-400"
                      }`}
                    >
                      <option value="" className="bg-[#141614] text-gray-400">
                        —
                      </option>
                      <option value="LONG" className="bg-[#141614] text-lime-400">
                        LONG
                      </option>
                      <option value="SHORT" className="bg-[#141614] text-red-400">
                        SHORT
                      </option>
                    </select>
                  </td>
                  <td className="px-2 py-1.5 w-10">
                    <button
                      onClick={() => deleteRow(entry.id)}
                      className="p-1 text-gray-500 hover:text-red-400 transition-colors"
                      title="Delete row"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <button
        onClick={addRow}
        disabled={isAdding}
        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-[#090B09] disabled:opacity-60"
        style={{ background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)" }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        {isAdding ? "Adding..." : "Add Row"}
      </button>
    </div>
  );
}
