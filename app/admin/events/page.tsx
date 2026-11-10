"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useTradeTimezone } from "@/lib/hooks/useTradeTimezone";
import {
  TIMEZONE_OPTIONS,
  fromDatetimeLocalValue,
  toDatetimeLocalValue,
  formatTradeTime,
  timezoneLabel,
} from "@/lib/utils/timezone";
import type { LiveEvent } from "@/lib/validations/liveEvent";

interface FormState {
  title: string;
  description: string;
  location: string;
  eventUrl: string;
  startsAt: string;
  endsAt: string;
}

const EMPTY_FORM: FormState = {
  title: "",
  description: "",
  location: "",
  eventUrl: "",
  startsAt: "",
  endsAt: "",
};

export default function AdminEventsPage() {
  const router = useRouter();
  const { isAdmin, loading: authLoading } = useAuthContext();
  const { timezone, setTimezone } = useTradeTimezone();

  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push("/");
    }
  }, [authLoading, isAdmin, router]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/events");
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Failed to load events");
      }
      const data = await response.json();
      setEvents(data.events ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) loadEvents();
  }, [isAdmin, loadEvents]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const startEdit = (event: LiveEvent) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      description: event.description,
      location: event.location,
      eventUrl: event.eventUrl,
      startsAt: toDatetimeLocalValue(event.startsAt, timezone),
      endsAt: event.endsAt ? toDatetimeLocalValue(event.endsAt, timezone) : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        location: form.location,
        eventUrl: form.eventUrl,
        startsAt: fromDatetimeLocalValue(form.startsAt, timezone),
        endsAt: form.endsAt ? fromDatetimeLocalValue(form.endsAt, timezone) : null,
      };

      const url = editingId ? `/api/admin/events/${editingId}` : "/api/admin/events";
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Failed to save event");
      }
      resetForm();
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this event?")) return;
    try {
      const response = await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Failed to delete event");
      }
      setEvents((prev) => prev.filter((event) => event.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  };

  if (authLoading || !isAdmin) {
    return null;
  }

  const inputStyle =
    "w-full px-3 py-2 rounded-lg text-sm text-white font-space-grotesk bg-white/10 border border-white/10 focus:outline-none focus:border-lime-500/40";

  return (
    <div className="min-h-screen px-4 lg:px-6 py-6 pb-24 lg:pb-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white font-space-grotesk">Manage Live Events</h1>
        <p className="text-sm text-gray-400 font-space-grotesk mt-1">
          Schedule upcoming live sessions shown on the public events calendar.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200 mb-6 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-300 hover:text-red-100">
            ✕
          </button>
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl p-5 mb-8 space-y-4"
        style={{
          background: "rgba(255, 255, 255, 0.05)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <h2 className="text-lg font-semibold text-white font-space-grotesk">
          {editingId ? "Edit Event" : "New Event"}
        </h2>

        <div>
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk mb-1">
            Title
          </label>
          <input
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="Weekly Live Trading Session"
            className={inputStyle}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk mb-1">
            Timezone (for the times below)
          </label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className={inputStyle}
          >
            {TIMEZONE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value} className="bg-[#141614]">
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-400 font-space-grotesk mb-1">
              Starts At
            </label>
            <input
              type="datetime-local"
              value={form.startsAt}
              onChange={(e) => setForm((prev) => ({ ...prev, startsAt: e.target.value }))}
              className={inputStyle}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-400 font-space-grotesk mb-1">
              Ends At <span className="text-gray-600">(optional)</span>
            </label>
            <input
              type="datetime-local"
              value={form.endsAt}
              onChange={(e) => setForm((prev) => ({ ...prev, endsAt: e.target.value }))}
              className={inputStyle}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk mb-1">
            Location <span className="text-gray-600">(optional)</span>
          </label>
          <input
            value={form.location}
            onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
            placeholder="Discord Stage · #live-voice"
            className={inputStyle}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk mb-1">
            Event URL <span className="text-gray-600">(optional)</span>
          </label>
          <input
            value={form.eventUrl}
            onChange={(e) => setForm((prev) => ({ ...prev, eventUrl: e.target.value }))}
            placeholder="https://discord.gg/..."
            className={inputStyle}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-400 font-space-grotesk mb-1">
            Description <span className="text-gray-600">(optional)</span>
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            rows={3}
            placeholder="What is this event about?"
            className={`${inputStyle} resize-none`}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg text-sm font-semibold font-space-grotesk text-[#090B09] disabled:opacity-60"
            style={{ background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)" }}
          >
            {saving ? "Saving..." : editingId ? "Update Event" : "Create Event"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-5 py-2 rounded-lg text-sm font-medium font-space-grotesk text-gray-300 border border-white/10 hover:bg-white/5"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* List */}
      <h2 className="text-sm font-semibold text-gray-400 font-space-grotesk uppercase tracking-wider mb-3">
        Scheduled Events · {timezoneLabel(timezone)}
      </h2>
      {loading ? (
        <div className="animate-pulse space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 bg-white/5 rounded-xl" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <p className="text-sm text-gray-500 font-space-grotesk">No events scheduled yet.</p>
      ) : (
        <div className="space-y-3">
          {events.map((event) => (
            <div
              key={event.id}
              className="rounded-xl p-4 flex items-start justify-between gap-3"
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div className="flex-1">
                <h3 className="text-base font-semibold text-white font-space-grotesk">
                  {event.title}
                </h3>
                <p className="text-sm text-lime-400 font-space-grotesk">
                  {formatTradeTime(event.startsAt, timezone)}
                  {event.endsAt && ` – ${formatTradeTime(event.endsAt, timezone)}`}
                </p>
                {event.location && (
                  <p className="text-xs text-gray-500 font-space-grotesk mt-1">📍 {event.location}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => startEdit(event)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium font-space-grotesk text-gray-300 border border-white/10 hover:bg-white/5"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(event.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium font-space-grotesk text-red-400 border border-red-500/30 hover:bg-red-500/10"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
