"use client";

import { useState } from "react";
import { FiExternalLink, FiSend, FiShield } from "react-icons/fi";
import type { DailyQuest } from "@/lib/types/dailyQuest";
import QuestStatusBadge from "./QuestStatusBadge";

export default function QuestCard({
  quest,
  signedIn,
  verified,
  onComplete,
  onSignIn,
}: {
  quest: DailyQuest;
  signedIn: boolean;
  verified: boolean;
  onComplete: (quest: DailyQuest, proof: string) => Promise<void>;
  onSignIn: () => void;
}) {
  const [proof, setProof] = useState(
    quest.submission?.status === "rejected"
      ? (quest.submission.proof_text ?? "")
      : "",
  );
  const [busy, setBusy] = useState(false);
  const submission = quest.submission;
  const blocked = quest.eligibility === "verified_discord" && !verified;
  const complete = async () => {
    setBusy(true);
    try {
      await onComplete(quest, proof);
    } finally {
      setBusy(false);
    }
  };
  return (
    <article className="flex flex-col rounded-lg border border-white/10 bg-[#1A1C1A] p-5 transition-colors hover:border-[#A2FE00]/30">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded bg-[#A2FE00]/10 px-2 py-1 text-xs font-bold text-[#A2FE00]">
              +{quest.points} pts
            </span>
            {quest.quest_type === "one_time" && (
              <span className="rounded bg-[#C084FC]/10 px-2 py-1 text-xs font-bold text-[#C084FC]">
                Bonus
              </span>
            )}
            {quest.eligibility === "verified_discord" && (
              <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                <FiShield /> Verified members
              </span>
            )}
            {quest.proof_mode === "auto_check" && (
              <span className="rounded bg-[#60A5FA]/10 px-2 py-1 text-[11px] font-semibold text-[#60A5FA]">
                Instant verify
              </span>
            )}
            {quest.category && (
              <span className="rounded bg-white/5 px-2 py-1 text-[11px] font-medium text-[#9CA3AF]">
                {quest.category}
              </span>
            )}
            {typeof quest.remaining === "number" && (
              <span
                className={`rounded px-2 py-1 text-[11px] font-semibold ${
                  quest.remaining > 0
                    ? "bg-amber-400/10 text-amber-300"
                    : "bg-red-400/10 text-red-300"
                }`}
              >
                {quest.remaining > 0
                  ? `${quest.remaining} left`
                  : "Fully claimed"}
              </span>
            )}
          </div>
          <h2 className="font-space-grotesk text-lg font-bold text-white">
            {quest.icon && <span className="mr-1.5">{quest.icon}</span>}
            {quest.title}
          </h2>
        </div>
        {submission && <QuestStatusBadge value={submission.status} />}
      </div>
      {quest.description && (
        <p className="text-sm leading-6 text-[#D1D5DB]">{quest.description}</p>
      )}
      {quest.instructions && (
        <p className="mt-3 whitespace-pre-wrap text-xs leading-5 text-[#9CA3AF]">
          {quest.instructions}
        </p>
      )}
      {quest.action_url && (
        <a
          href={quest.action_url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#60A5FA] hover:text-[#93C5FD]"
        >
          Open task <FiExternalLink />
        </a>
      )}
      <div className="mt-auto">
        {!signedIn ? (
          <button
            type="button"
            onClick={onSignIn}
            className="mt-5 flex h-10 w-full items-center justify-center rounded-md border border-[#A2FE00]/40 text-sm font-semibold text-[#A2FE00] transition-colors hover:bg-[#A2FE00]/10"
          >
            Sign in to participate
          </button>
        ) : blocked ? (
          <a
            href="/profile"
            className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-md border border-amber-400/30 text-sm font-semibold text-amber-300 transition-colors hover:bg-amber-400/10"
          >
            <FiShield /> Verify Discord membership
          </a>
        ) : submission && submission.status !== "rejected" ? (
          <div
            className={`mt-5 rounded-md bg-white/5 p-3 text-sm leading-6 ${
              submission.status === "accepted"
                ? "text-[#A2FE00]"
                : "text-amber-300"
            }`}
          >
            {submission.status === "accepted"
              ? `${submission.points_awarded} points awarded.`
              : "Your proof is waiting for admin review."}
          </div>
        ) : quest.remaining === 0 ? (
          <div className="mt-5 rounded-md border border-red-400/20 bg-red-400/5 p-3 text-sm leading-6 text-red-200">
            This quest has been fully claimed.
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {quest.proof_mode !== "instant" && (
              <div>
                <label className="mb-1.5 block text-xs text-[#D1D5DB]">
                  {quest.proof_label}
                </label>
                <input
                  type={quest.proof_type === "url" ? "url" : "text"}
                  value={proof}
                  onChange={(event) => setProof(event.target.value)}
                  placeholder={
                    quest.proof_type === "url" ? "https://..." : "Enter proof"
                  }
                  className="h-10 w-full rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white outline-none focus:border-[#A2FE00]/50"
                />
              </div>
            )}
            {submission?.rejection_reason && (
              <p className="rounded-md border border-red-400/20 bg-red-400/5 p-3 text-xs leading-5 text-red-200">
                Changes requested: {submission.rejection_reason}
              </p>
            )}
            <button
              disabled={
                busy || (quest.proof_mode !== "instant" && !proof.trim())
              }
              onClick={() => void complete()}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#A2FE00] text-sm font-semibold text-[#090B09] transition-opacity disabled:opacity-50"
            >
              <FiSend />{" "}
              {busy
                ? "Submitting..."
                : submission
                  ? "Resubmit proof"
                  : quest.proof_mode === "instant"
                    ? "Mark complete"
                    : quest.proof_mode === "auto_check"
                      ? "Verify & complete"
                      : "Submit proof"}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
