"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { FiAlertTriangle, FiCheckCircle, FiRefreshCw, FiSearch, FiShield } from "react-icons/fi";
import { useAuthContext } from "@/app/components/auth/AuthProvider";

type RecoverableAccount = {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  display_name: string | null;
  discord_name: string | null;
  discord_user_id: string | null;
  role: string;
};

type RecoveryAudit = {
  id: string;
  target_user_id: string;
  actor_user_id: string;
  event_type: "requested" | "succeeded" | "failed";
  old_email: string | null;
  new_email: string;
  ownership_method: string;
  reason: string;
  error_code: string | null;
  created_at: string;
};

const fieldClass =
  "h-11 w-full rounded-md border border-white/10 bg-[#141614] px-3 text-sm text-white outline-none focus:border-[#A2FE00]/50";

export default function AccountRecoveryPage() {
  const { isSuperAdmin, loading: authLoading } = useAuthContext();
  const [accounts, setAccounts] = useState<RecoverableAccount[]>([]);
  const [audit, setAudit] = useState<RecoveryAudit[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [replacementEmail, setReplacementEmail] = useState("");
  const [ownershipMethod, setOwnershipMethod] = useState("discord_identity");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    if (!isSuperAdmin) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/account-recovery", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to load account recovery");
      setAccounts(body.accounts ?? []);
      setAudit(body.audit ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load account recovery");
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    if (!authLoading) void load();
  }, [authLoading, load]);

  const selected = accounts.find((account) => account.id === selectedId) ?? null;
  const filteredAccounts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return accounts;
    return accounts.filter((account) =>
      [account.email, account.display_name, account.discord_name, account.discord_user_id, account.id]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [accounts, search]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected || !confirmed || submitting) return;
    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/account-recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: selected.id,
          replacement_email: replacementEmail,
          ownership_method: ownershipMethod,
          reason,
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Recovery failed");
      setMessage(body.message);
      setSelectedId("");
      setReplacementEmail("");
      setReason("");
      setConfirmed(false);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Recovery failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return <main className="min-h-screen bg-[#141614] p-8 text-[#9CA3AF]">Checking access...</main>;
  }
  if (!isSuperAdmin) {
    return <main className="min-h-screen bg-[#141614] p-8 text-red-300">Super-admin access required.</main>;
  }

  return (
    <main className="min-h-screen bg-[#141614] px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px]">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase text-[#A2FE00]">Super Admin</p>
            <h1 className="text-2xl font-bold sm:text-3xl">Account recovery</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9CA3AF]">
              Recover unconfirmed accounts without changing their user ID or linked application data.
            </p>
          </div>
          <button onClick={() => void load()} disabled={loading} className="flex h-10 items-center gap-2 rounded-md border border-white/10 px-3 text-sm disabled:opacity-50">
            <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </header>

        {error && <div role="alert" className="mb-5 rounded-md border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200">{error}</div>}
        {message && <div role="status" className="mb-5 flex items-start gap-2 rounded-md border border-[#A2FE00]/20 bg-[#A2FE00]/5 p-4 text-sm text-[#D9FF9B]"><FiCheckCircle className="mt-0.5 shrink-0" />{message}</div>}

        <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
          <section className="min-w-0">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Unconfirmed accounts</h2>
              <span className="text-xs text-[#6B7280]">{accounts.length} available</span>
            </div>
            <label className="relative mb-3 block">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280]" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search email, Discord, or user ID" className={`${fieldClass} pl-10`} />
            </label>
            <div className="max-h-[560px] overflow-y-auto rounded-md border border-white/10 bg-[#101210]">
              {loading ? (
                <p className="p-5 text-sm text-[#9CA3AF]">Loading accounts...</p>
              ) : filteredAccounts.length ? (
                filteredAccounts.map((account) => (
                  <button
                    key={account.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(account.id);
                      setConfirmed(false);
                      setMessage("");
                    }}
                    className={`block w-full border-b border-white/5 p-4 text-left last:border-0 ${selectedId === account.id ? "bg-[#A2FE00]/10" : "hover:bg-white/[0.03]"}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{account.display_name || account.discord_name || "Unnamed member"}</p>
                        <p className="mt-1 truncate text-xs text-[#9CA3AF]">{account.email}</p>
                      </div>
                      <span className="rounded border border-amber-400/20 px-2 py-1 text-[10px] uppercase text-amber-300">Unconfirmed</span>
                    </div>
                    <p className="mt-2 truncate font-mono text-[10px] text-[#5F665F]">{account.id}</p>
                  </button>
                ))
              ) : (
                <p className="p-5 text-sm text-[#9CA3AF]">No matching unconfirmed accounts.</p>
              )}
            </div>
          </section>

          <section className="rounded-md border border-white/10 bg-[#1A1C1A] p-5">
            <div className="mb-5 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#A2FE00]/10 text-[#A2FE00]"><FiShield /></div>
              <div>
                <h2 className="font-semibold">Recover selected account</h2>
                <p className="mt-1 text-xs leading-5 text-[#9CA3AF]">This confirms the new address immediately, then emails a password-reset link.</p>
              </div>
            </div>

            {selected ? (
              <form onSubmit={submit} className="space-y-4">
                <div className="rounded-md border border-white/10 bg-black/20 p-3 text-sm">
                  <p className="font-medium">{selected.display_name || selected.discord_name || "Unnamed member"}</p>
                  <p className="mt-1 break-all text-xs text-[#9CA3AF]">Current email: {selected.email}</p>
                  {selected.discord_user_id && <p className="mt-1 text-xs text-[#9CA3AF]">Discord ID: {selected.discord_user_id}</p>}
                </div>
                <label className="block text-xs text-[#D1D5DB]">Replacement email
                  <input type="email" required value={replacementEmail} onChange={(event) => setReplacementEmail(event.target.value)} className={`${fieldClass} mt-1.5`} />
                </label>
                <label className="block text-xs text-[#D1D5DB]">Ownership verification method
                  <select value={ownershipMethod} onChange={(event) => setOwnershipMethod(event.target.value)} className={`${fieldClass} mt-1.5`}>
                    <option value="discord_identity">Verified Discord identity</option>
                    <option value="existing_profile_data">Matched existing profile data</option>
                    <option value="administrator_known_member">Known personally by administrator</option>
                    <option value="other">Other documented method</option>
                  </select>
                </label>
                <label className="block text-xs text-[#D1D5DB]">Audit reason
                  <textarea required minLength={20} maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Describe how ownership was verified and why recovery is necessary." className={`${fieldClass} mt-1.5 min-h-28 py-3`} />
                </label>
                <label className="flex items-start gap-3 rounded-md border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-5 text-amber-100">
                  <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-1" />
                  <span>I verified this member&apos;s ownership and understand this action changes their authentication email.</span>
                </label>
                <button disabled={!confirmed || submitting} className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#A2FE00] font-semibold text-[#090B09] disabled:opacity-50">
                  <FiShield /> {submitting ? "Recovering account..." : "Recover account"}
                </button>
              </form>
            ) : (
              <div className="flex min-h-72 flex-col items-center justify-center text-center text-[#6B7280]">
                <FiAlertTriangle className="mb-3 text-3xl" />
                <p className="text-sm">Select an unconfirmed account to begin.</p>
              </div>
            )}
          </section>
        </div>

        <section className="mt-8">
          <h2 className="mb-3 text-base font-semibold">Recent recovery audit</h2>
          <div className="overflow-x-auto rounded-md border border-white/10">
            <table className="min-w-[820px] w-full text-left text-xs">
              <thead className="bg-[#101210] text-[#9CA3AF]"><tr><th className="p-3">Time</th><th className="p-3">Status</th><th className="p-3">Old email</th><th className="p-3">New email</th><th className="p-3">Method</th><th className="p-3">Reason</th></tr></thead>
              <tbody>
                {audit.map((item) => (
                  <tr key={item.id} className="border-t border-white/5">
                    <td className="whitespace-nowrap p-3 text-[#9CA3AF]">{new Date(item.created_at).toLocaleString()}</td>
                    <td className={`p-3 font-semibold ${item.event_type === "succeeded" ? "text-[#A2FE00]" : item.event_type === "failed" ? "text-red-300" : "text-amber-300"}`}>{item.event_type}</td>
                    <td className="p-3">{item.old_email || "-"}</td><td className="p-3">{item.new_email}</td><td className="p-3">{item.ownership_method.replaceAll("_", " ")}</td><td className="max-w-sm truncate p-3" title={item.reason}>{item.reason}</td>
                  </tr>
                ))}
                {!audit.length && <tr><td colSpan={6} className="p-5 text-center text-[#6B7280]">No recovery events recorded.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
