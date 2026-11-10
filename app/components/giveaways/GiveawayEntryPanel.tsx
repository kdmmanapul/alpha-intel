"use client";

import Link from "next/link";
import { FiCheck, FiExternalLink, FiLock, FiLogIn, FiSend, FiShield, FiX } from "react-icons/fi";
import type { GiveawayDetail, GiveawayTaskSubmission } from "@/lib/types/giveaway";
import { GiveawaySponsorNotice } from "./GiveawayOfficialRules";

const ENTRY_COPY: Record<string, { label: string; detail: string }> = {
  eligible: { label: "You're in", detail: "Your entry is locked in for the draw." },
  pending_review: {
    label: "In review",
    detail: "An admin is checking your proof. You'll see the result here.",
  },
};

/** Everything a member does to get, keep or withdraw their Entry. */
export default function GiveawayEntryPanel({
  giveaway,
  signedIn,
  verified,
  proofs,
  busy,
  onProofChange,
  onSubmit,
  onWithdraw,
  onSignIn,
}: {
  giveaway: GiveawayDetail;
  signedIn: boolean;
  verified: boolean;
  proofs: Record<string, string>;
  busy: boolean;
  onProofChange: (taskId: string, value: string) => void;
  onSubmit: () => void;
  onWithdraw: () => void;
  onSignIn: () => void;
}) {
  const entry = giveaway.current_entry;
  const settled = entry && !["rejected", "withdrawn"].includes(entry.status);
  const canSubmit = giveaway.phase === "active" && verified && !settled;

  return (
    <aside className="h-fit rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-4 sm:p-5 lg:sticky lg:top-5">
      <h2 className="ticket-display text-[21px] font-semibold text-[var(--ticket-ink)]">
        Your entry
      </h2>

      {!signedIn ? (
        <div className="mt-4">
          <p className="ticket-body mb-4 flex items-start gap-2.5 rounded-[6px] border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] p-3 text-[13px] leading-relaxed text-[var(--ticket-ink-soft)]">
            <FiLogIn className="mt-0.5 shrink-0 text-[var(--ticket-value)]" aria-hidden="true" />
            Sign in to check your eligibility and claim your entry ticket.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="ticket-display h-11 w-full rounded-[6px] bg-[var(--ticket-value)] text-[16px] font-semibold text-[#0D0F0A]"
          >
            Sign in to enter
          </button>
        </div>
      ) : !verified ? (
        <div className="mt-4">
          <p className="ticket-body mb-4 flex items-start gap-2.5 rounded-[6px] border border-[rgba(251,191,36,0.25)] bg-[rgba(251,191,36,0.05)] p-3 text-[13px] leading-relaxed text-[#FBBF24]">
            <FiLock className="mt-0.5 shrink-0" aria-hidden="true" />
            This one is for members with the verified Discord role.
          </p>
          <Link
            href="/profile"
            className="ticket-display flex h-11 items-center justify-center rounded-[6px] border border-[var(--ticket-edge)] text-[16px] font-semibold text-[var(--ticket-value)]"
          >
            Check your Discord
          </Link>
        </div>
      ) : giveaway.phase !== "active" ? (
        <p className="ticket-body mt-4 rounded-[6px] border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] p-4 text-[13px] leading-relaxed text-[var(--ticket-ink-faint)]">
          Entries are {giveaway.phase === "upcoming" ? "not open yet" : "closed"}.
        </p>
      ) : settled && entry ? (
        <div className="mt-4">
          <div className="rounded-[6px] border border-[var(--ticket-edge-strong)] bg-[var(--ticket-value-dim)] p-4">
            <p className="ticket-display text-[17px] font-semibold text-[var(--ticket-value)]">
              {ENTRY_COPY[entry.status]?.label ?? entry.status.replace("_", " ")}
            </p>
            <p className="ticket-body mt-1.5 text-[13px] leading-relaxed text-[var(--ticket-ink-soft)]">
              {ENTRY_COPY[entry.status]?.detail ?? ""}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onWithdraw}
            className="ticket-data mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-[6px] border border-[rgba(248,113,113,0.3)] text-[11px] uppercase tracking-[0.12em] text-[var(--ticket-void)] disabled:opacity-40"
          >
            <FiX aria-hidden="true" /> Withdraw
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          {giveaway.eligibility_copy && (
            <p className="ticket-body rounded-[6px] border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] p-3 text-[12px] leading-relaxed text-[var(--ticket-ink-soft)]">
              {giveaway.eligibility_copy}
            </p>
          )}
          {entry?.status === "rejected" && (
            <p className="ticket-body rounded-[6px] border border-[rgba(248,113,113,0.25)] bg-[rgba(248,113,113,0.05)] p-3 text-[13px] leading-relaxed text-[var(--ticket-void)]">
              <strong>Needs another look:</strong>{" "}
              {entry.rejection_reason || "Check the task notes below and send it again."}
            </p>
          )}

          {giveaway.tasks.map((task, index) => {
            const submission = entry?.submissions?.find(
              (item: GiveawayTaskSubmission) => item.task_id === task.id,
            );
            return (
              <div
                key={task.id}
                className="border-b border-[var(--ticket-rule)] pb-4 last:border-0 last:pb-0"
              >
                <div className="flex gap-3">
                  <span className="ticket-data mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border border-[var(--ticket-rule)] text-[10px] text-[var(--ticket-ink-faint)]">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="ticket-body text-[14px] font-medium text-[var(--ticket-ink)]">
                      {task.title}
                    </h3>
                    {task.instructions && (
                      <p className="ticket-body mt-1 text-[12px] leading-relaxed text-[var(--ticket-ink-soft)]">
                        {task.instructions}
                      </p>
                    )}
                    {task.action_url && (
                      <a
                        href={task.action_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ticket-data mt-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-[var(--ticket-value)]"
                      >
                        Open <FiExternalLink aria-hidden="true" />
                      </a>
                    )}

                    {task.proof_label ? (
                      <label className="mt-3 block">
                        <span className="ticket-eyebrow mb-1.5 block">{task.proof_label}</span>
                        <input
                          value={proofs[task.id] || ""}
                          onChange={(event) => onProofChange(task.id, event.target.value)}
                          className="ticket-body h-10 w-full rounded-[5px] border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] px-3 text-[14px] text-[var(--ticket-ink)] outline-none focus:border-[var(--ticket-edge-strong)]"
                        />
                      </label>
                    ) : (
                      <label className="ticket-body mt-3 flex cursor-pointer items-center gap-2.5 rounded-[5px] border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] p-3 text-[12px] text-[var(--ticket-ink-soft)]">
                        <input
                          type="checkbox"
                          checked={proofs[task.id] === "__confirmed__"}
                          onChange={(event) =>
                            onProofChange(task.id, event.target.checked ? "__confirmed__" : "")
                          }
                          className="h-4 w-4 accent-[var(--ticket-value)]"
                        />
                        I&apos;ve done this
                      </label>
                    )}

                    {submission?.status === "rejected" && (
                      <p className="ticket-body mt-2 text-[12px] text-[var(--ticket-void)]">
                        {submission.rejection_reason}
                      </p>
                    )}
                    <p className="ticket-data mt-2 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-[var(--ticket-ink-faint)]">
                      {task.requires_review ? (
                        <>
                          <FiShield aria-hidden="true" /> Admin checks this
                        </>
                      ) : (
                        <>
                          <FiCheck aria-hidden="true" /> Self-confirmed
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            disabled={!canSubmit || busy}
            onClick={onSubmit}
            className="ticket-display flex h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--ticket-value)] text-[16px] font-semibold text-[#0D0F0A] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiSend aria-hidden="true" />
            {busy ? "Sending…" : entry?.status === "rejected" ? "Send again" : "Claim my entry"}
          </button>
          <p className="ticket-body text-center text-[11px] leading-relaxed text-[var(--ticket-ink-faint)]">
            One entry per verified account. Membership is checked again before the draw.
          </p>
        </div>
      )}

      <GiveawaySponsorNotice className="mt-4 border-t border-[var(--ticket-rule)] pt-3" />
    </aside>
  );
}
