"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FiArrowLeft, FiCheck, FiExternalLink, FiGift, FiLock, FiLogIn, FiSend, FiShield, FiUsers, FiX } from "react-icons/fi";
import GiveawayCountdown from "@/app/components/giveaways/GiveawayCountdown";
import GiveawayStatusBadge from "@/app/components/giveaways/GiveawayStatusBadge";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import LoginModalContent from "@/app/components/modal/LoginModal";
import type { GiveawayDetail, GiveawayTaskSubmission } from "@/lib/types/giveaway";

const entryTone: Record<string, string> = { eligible: "#A2FE00", pending_review: "#FBBF24", rejected: "#F87171", withdrawn: "#9CA3AF" };

export default function GiveawayDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading, hasVerifiedDiscordRole } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const [giveaway, setGiveaway] = useState<GiveawayDetail | null>(null);
  const [proofs, setProofs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const response = await fetch(`/api/giveaways/${id}`, { cache: "no-store" });
    if (response.ok) {
      const body: GiveawayDetail = await response.json();
      setGiveaway(body);
      const existing = Object.fromEntries((body.current_entry?.submissions ?? []).map((item) => [item.task_id, item.proof_text ?? ""]));
      setProofs(existing);
    } else setGiveaway(null);
    setLoading(false);
  }, [id]);
  useEffect(() => {
    // Initial route hydration.
    void load();
  }, [load]);

  const winner = useMemo(() => giveaway?.winners.find((item) => item.entry_id === giveaway.current_entry?.id), [giveaway]);
  const canSubmit = giveaway?.phase === "active" && hasVerifiedDiscordRole && (!giveaway.current_entry || ["rejected", "withdrawn"].includes(giveaway.current_entry.status));

  const submitEntry = async () => {
    if (!giveaway) return;
    setBusy(true); setMessage(null);
    const response = await fetch(`/api/giveaways/${giveaway.id}/entry`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ submissions: giveaway.tasks.map((task) => ({ task_id: task.id, proof_text: proofs[task.id] || null })) }) });
    const body = await response.json();
    setMessage({ type: response.ok ? "success" : "error", text: response.ok ? "Your entry has been submitted." : body.error || "Could not submit entry" });
    if (response.ok) await load();
    setBusy(false);
  };

  const withdraw = async () => {
    if (!giveaway || !window.confirm("Withdraw your entry? You can re-enter while the giveaway remains open.")) return;
    setBusy(true);
    const response = await fetch(`/api/giveaways/${giveaway.id}/entry`, { method: "DELETE" });
    const body = await response.json();
    setMessage({ type: response.ok ? "success" : "error", text: response.ok ? "Your entry was withdrawn." : body.error || "Could not withdraw entry" });
    if (response.ok) await load();
    setBusy(false);
  };

  if (loading || authLoading) return <div className="min-h-screen bg-[#141614] p-8"><div className="mx-auto h-[520px] max-w-[1100px] animate-pulse rounded-lg bg-white/5" /></div>;
  if (!giveaway) return <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#141614] text-white"><h1 className="text-2xl font-bold">Giveaway not found</h1><Link href="/giveaways" className="mt-4 text-[#A2FE00]">Back to giveaways</Link></div>;

  return (
    <main className="min-h-screen bg-[#141614] px-5 py-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1160px]">
        <Link href="/giveaways" className="mb-5 inline-flex items-center gap-2 text-sm text-[#9CA3AF] hover:text-white"><FiArrowLeft /> All giveaways</Link>
        <section className="relative mb-7 overflow-hidden rounded-lg border border-white/10 bg-[#101210]">
          <div className="relative min-h-[360px] lg:min-h-[440px]"><Image src={giveaway.cover_image_url || "/images/announcement-bg.png"} alt="" fill priority className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-[#101210] via-[#101210]/60 to-transparent" /></div>
          <div className="absolute inset-x-0 bottom-0 p-6 lg:p-9"><div className="mb-4 flex flex-wrap gap-2"><GiveawayStatusBadge value={giveaway.phase} />{giveaway.current_entry && <span className="rounded-md border px-2.5 py-1 text-xs font-semibold capitalize" style={{ color: entryTone[giveaway.current_entry.status], borderColor: `${entryTone[giveaway.current_entry.status]}55`, background: `${entryTone[giveaway.current_entry.status]}18` }}>Entry: {giveaway.current_entry.status.replace("_", " ")}</span>}</div><h1 className="max-w-4xl text-3xl font-bold leading-tight text-white lg:text-5xl" style={{ fontFamily: "var(--font-space-grotesk)" }}>{giveaway.title}</h1><p className="mt-4 max-w-3xl text-sm leading-7 text-[#D1D5DB] lg:text-base">{giveaway.description}</p><div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#D1D5DB]"><span className="flex items-center gap-2"><FiUsers className="text-[#A2FE00]" /> {giveaway.entry_count} entries</span><span>{giveaway.phase === "active" ? <GiveawayCountdown target={giveaway.ends_at} /> : giveaway.phase === "upcoming" ? <GiveawayCountdown target={giveaway.starts_at} prefix="Opens in " /> : `Ended ${new Date(giveaway.ends_at).toLocaleString()}`}</span></div></div>
        </section>

        {winner && <section className="mb-6 rounded-lg border border-[#A2FE00]/30 bg-[#A2FE00]/5 p-5 lg:p-6"><div className="flex items-start gap-3"><FiGift className="mt-1 text-2xl text-[#A2FE00]" /><div><p className="text-xs font-bold uppercase tracking-wider text-[#A2FE00]">You are a winner</p><h2 className="mt-1 text-xl font-bold text-white">{winner.prize?.title}</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#D1D5DB]">{giveaway.claim_instructions || "An Alpha Intel administrator will contact you using your profile details."}</p><p className="mt-3 text-sm text-[#9CA3AF]">Claim status: <span className="capitalize text-white">{winner.status}</span></p></div></div></section>}
        {message && <div className="mb-6 rounded-md border px-4 py-3 text-sm" style={{ borderColor: message.type === "success" ? "rgba(162,254,0,.3)" : "rgba(248,113,113,.3)", background: message.type === "success" ? "rgba(162,254,0,.06)" : "rgba(248,113,113,.06)", color: message.type === "success" ? "#A2FE00" : "#FCA5A5" }}>{message.text}</div>}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <section className="rounded-lg border border-white/10 bg-[#1A1C1A] p-5 lg:p-6"><h2 className="mb-5 flex items-center gap-2 text-xl font-bold text-white"><FiGift className="text-[#A2FE00]" /> Prizes</h2><div className="space-y-3">{giveaway.prizes.map((prize) => <div key={prize.id} className="flex items-start justify-between gap-4 border-b border-white/10 pb-4 last:border-0 last:pb-0"><div><h3 className="font-semibold text-white">{prize.title}</h3>{prize.description && <p className="mt-1 text-sm leading-6 text-[#9CA3AF]">{prize.description}</p>}</div><span className="shrink-0 rounded bg-white/5 px-2 py-1 text-xs text-[#D1D5DB]">{prize.quantity} winner{prize.quantity === 1 ? "" : "s"}</span></div>)}</div></section>
            <section className="rounded-lg border border-white/10 bg-[#1A1C1A] p-5 lg:p-6"><h2 className="mb-4 text-xl font-bold text-white">Rules</h2><p className="whitespace-pre-wrap text-sm leading-7 text-[#D1D5DB]">{giveaway.rules || "Complete every required task and maintain verified member status through the draw."}</p></section>
            {giveaway.winners.length > 0 && <section className="rounded-lg border border-white/10 bg-[#1A1C1A] p-5 lg:p-6"><h2 className="mb-4 text-xl font-bold text-white">Winners</h2><div className="divide-y divide-white/10">{giveaway.winners.map((item) => <div key={item.id} className="flex items-center justify-between gap-4 py-3"><div><p className="font-medium text-white">{item.masked_name}</p><p className="text-xs text-[#9CA3AF]">{item.prize?.title}</p></div><span className="text-xs capitalize text-[#A2FE00]">{item.status}</span></div>)}</div></section>}
          </div>

          <aside className="h-fit rounded-lg border border-white/10 bg-[#1A1C1A] p-5 lg:sticky lg:top-5">
            <h2 className="text-xl font-bold text-white">Enter giveaway</h2>
            {!user ? <div className="mt-5"><div className="mb-4 flex items-start gap-3 rounded-md bg-white/5 p-3 text-sm text-[#D1D5DB]"><FiLogIn className="mt-0.5 shrink-0 text-[#A2FE00]" /> Sign in to check your member eligibility and complete the entry tasks.</div><button onClick={() => openModal({ component: <LoginModalContent onClose={closeModal} />, maxWidth: "440px" })} className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#A2FE00] font-semibold text-[#090B09]">Sign in to enter</button></div>
            : !hasVerifiedDiscordRole ? <div className="mt-5"><div className="mb-4 flex items-start gap-3 rounded-md border border-amber-400/20 bg-amber-400/5 p-3 text-sm leading-6 text-amber-100"><FiLock className="mt-1 shrink-0 text-amber-300" /> This giveaway is reserved for members with the verified Discord role.</div><Link href="/profile" className="flex h-11 items-center justify-center rounded-md border border-[#A2FE00]/40 text-sm font-semibold text-[#A2FE00]">Review Discord profile</Link></div>
            : giveaway.phase !== "active" ? <div className="mt-5 rounded-md bg-white/5 p-4 text-sm leading-6 text-[#9CA3AF]">Entries are {giveaway.phase === "upcoming" ? "not open yet" : "closed"}.</div>
            : giveaway.current_entry && !["rejected", "withdrawn"].includes(giveaway.current_entry.status) ? <div className="mt-5"><div className="rounded-md border p-4" style={{ borderColor: `${entryTone[giveaway.current_entry.status]}44`, background: `${entryTone[giveaway.current_entry.status]}0D` }}><p className="font-semibold capitalize" style={{ color: entryTone[giveaway.current_entry.status] }}>{giveaway.current_entry.status.replace("_", " ")}</p><p className="mt-2 text-sm leading-6 text-[#D1D5DB]">{giveaway.current_entry.status === "eligible" ? "Your entry is approved for the draw." : "Your proof is waiting for an administrator to review it."}</p></div><button disabled={busy} onClick={() => void withdraw()} className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-md border border-red-400/30 text-sm text-red-300"><FiX /> Withdraw entry</button></div>
            : <div className="mt-5 space-y-4">{giveaway.eligibility_copy && <p className="rounded-md bg-white/5 p-3 text-xs leading-5 text-[#D1D5DB]">{giveaway.eligibility_copy}</p>}{giveaway.current_entry?.status === "rejected" && <div className="rounded-md border border-red-400/20 bg-red-400/5 p-3 text-sm leading-6 text-red-200"><strong>Changes requested:</strong> {giveaway.current_entry.rejection_reason || "Review the task feedback below and resubmit."}</div>}{giveaway.tasks.map((task, index) => { const submission = giveaway.current_entry?.submissions?.find((item: GiveawayTaskSubmission) => item.task_id === task.id); return <div key={task.id} className="border-b border-white/10 pb-4 last:border-0"><div className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#A2FE00]/10 text-xs font-bold text-[#A2FE00]">{index + 1}</span><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold text-white">{task.title}</h3>{task.instructions && <p className="mt-1 text-xs leading-5 text-[#9CA3AF]">{task.instructions}</p>}{task.action_url && <a href={task.action_url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA]">Open task <FiExternalLink /></a>}{task.proof_label ? <div className="mt-3"><label className="mb-1.5 block text-xs text-[#D1D5DB]">{task.proof_label}</label><input value={proofs[task.id] || ""} onChange={(event) => setProofs((current) => ({ ...current, [task.id]: event.target.value }))} className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white outline-none focus:border-[#A2FE00]/50" /></div> : <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-md border border-white/10 bg-white/[.03] p-3 text-xs text-[#D1D5DB]"><input type="checkbox" checked={proofs[task.id] === "__confirmed__"} onChange={(event) => setProofs((current) => ({ ...current, [task.id]: event.target.checked ? "__confirmed__" : "" }))} className="h-4 w-4 accent-[#A2FE00]" /> I completed this task</label>}{submission?.status === "rejected" && <p className="mt-2 text-xs text-red-300">{submission.rejection_reason}</p>}<p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#6B7280]">{task.requires_review ? <><FiShield /> Proof reviewed by admin</> : <><FiCheck /> Self-confirmed task</>}</p></div></div></div>; })}<button disabled={!canSubmit || busy} onClick={() => void submitEntry()} className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#A2FE00] font-semibold text-[#090B09] disabled:cursor-not-allowed disabled:opacity-50"><FiSend /> {busy ? "Submitting..." : giveaway.current_entry?.status === "rejected" ? "Resubmit entry" : "Submit entry"}</button><p className="text-center text-[11px] leading-5 text-[#6B7280]">One entry per verified account. Your membership is checked again before the draw.</p></div>}
          </aside>
        </div>
      </div>
    </main>
  );
}
