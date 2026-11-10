"use client";

import { useState } from "react";
import { FiExternalLink, FiInstagram, FiFacebook, FiShield, FiLink } from "react-icons/fi";
import type { DailyQuest } from "@/lib/types/dailyQuest";
import { engagementActionLabel } from "@/lib/constants/socialEngagement";
import TicketStub, { type StubState } from "./ticket/TicketStub";
import TicketChip from "./ticket/TicketChip";
import SwipeToComplete from "./ticket/SwipeToComplete";

const PLATFORM_ICON = { facebook: FiFacebook, instagram: FiInstagram } as const;
const PLATFORM_NAME = { facebook: "Facebook", instagram: "Instagram" } as const;

function stubStateFor(quest: DailyQuest, blocked: boolean): StubState {
  if (blocked || quest.locked) return "locked";
  const status = quest.submission?.status;
  if (status === "accepted") return "earned";
  if (status === "pending_review") return "pending";
  if (status === "rejected") return "void";
  return "open";
}

export default function QuestCard({
  quest,
  signedIn,
  verified,
  onComplete,
  onSignIn,
  onLinkAccount,
}: {
  quest: DailyQuest;
  signedIn: boolean;
  verified: boolean;
  onComplete: (quest: DailyQuest, proof: string) => Promise<void>;
  onSignIn: () => void;
  onLinkAccount?: (quest: DailyQuest) => void;
}) {
  const submission = quest.submission;
  const [proof, setProof] = useState(
    submission?.status === "rejected" ? (submission.proof_text ?? "") : "",
  );
  const [busy, setBusy] = useState(false);

  const blocked = quest.eligibility === "verified_discord" && !verified;
  const state = stubStateFor(quest, blocked);
  const isSocial = quest.proof_mode === "social_verified";
  const needsLink = isSocial && signedIn && quest.social_link_ready === false;
  const settled = state === "earned" || state === "pending";

  const submit = async () => {
    setBusy(true);
    try {
      await onComplete(quest, proof);
    } finally {
      setBusy(false);
    }
  };

  const PlatformIcon = quest.social_platform ? PLATFORM_ICON[quest.social_platform] : null;

  return (
    <TicketStub
      state={state}
      actionable={!settled && !blocked}
      value={state === "earned" ? `+${submission?.points_awarded ?? quest.points}` : `+${quest.points}`}
      valueUnit="pts"
      eyebrow={
        <span className="flex items-center gap-2">
          {quest.category || (quest.quest_type === "one_time" ? "Bonus" : "Daily")}
          {quest.quest_type === "engagement" && PlatformIcon ? (
            <>
              <span aria-hidden="true">·</span>
              <PlatformIcon aria-hidden="true" />
              <span>{PLATFORM_NAME[quest.social_platform!]}</span>
            </>
          ) : null}
        </span>
      }
      title={quest.title}
      footer={
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {state === "earned" ? <TicketChip tone="value">Earned</TicketChip> : null}
            {state === "pending" ? <TicketChip tone="warn">In review</TicketChip> : null}
            {state === "void" ? <TicketChip tone="void">Try again</TicketChip> : null}
            {isSocial && state === "open" ? (
              <TicketChip tone="value">Verified automatically</TicketChip>
            ) : null}
            {quest.eligibility === "verified_discord" ? (
              <TicketChip icon={<FiShield aria-hidden="true" />}>Verified</TicketChip>
            ) : null}
            {quest.remaining !== null && quest.remaining !== undefined ? (
              <TicketChip tone={quest.remaining > 0 ? "neutral" : "void"}>
                {quest.remaining > 0 ? `${quest.remaining} left` : "All claimed"}
              </TicketChip>
            ) : null}
          </div>

          {renderAction()}
        </div>
      }
    >
      {quest.description}
      {submission?.status === "rejected" && submission.rejection_reason ? (
        <p className="mt-2 text-[var(--ticket-void)]">{submission.rejection_reason}</p>
      ) : null}
    </TicketStub>
  );

  function renderAction() {
    if (!signedIn) {
      return (
        <button
          type="button"
          onClick={onSignIn}
          className="ticket-display h-11 w-full rounded-[6px] border border-[var(--ticket-edge)] text-[16px] font-semibold text-[var(--ticket-value)]"
        >
          Sign in to earn
        </button>
      );
    }

    if (blocked) {
      return (
        <p className="ticket-body text-[12px] text-[var(--ticket-ink-faint)]">
          Verify your Discord membership to unlock this one.
        </p>
      );
    }

    if (state === "earned") {
      return (
        <p className="ticket-body text-[12px] text-[var(--ticket-ink-faint)]">
          Paid out. Nice work.
        </p>
      );
    }

    if (state === "pending") {
      return (
        <p className="ticket-body text-[12px] text-[var(--ticket-ink-faint)]">
          Sent for review. Your streak already counts today.
        </p>
      );
    }

    // Socially verified quests are never submitted from the app: the member acts
    // on the platform and the webhook credits them, usually before they come back.
    if (isSocial) {
      if (needsLink) {
        return (
          <button
            type="button"
            onClick={() => onLinkAccount?.(quest)}
            className="ticket-display flex h-11 w-full items-center justify-center gap-2 rounded-[6px] border border-[var(--ticket-edge-strong)] text-[16px] font-semibold text-[var(--ticket-value)]"
          >
            <FiLink aria-hidden="true" />
            Link {quest.social_platform ? PLATFORM_NAME[quest.social_platform] : "account"}
          </button>
        );
      }
      return (
        <div className="flex flex-col gap-2">
          <a
            href={quest.target_post_url ?? quest.action_url ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="ticket-display flex h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--ticket-value)] text-[16px] font-semibold text-[#0D0F0A]"
          >
            {/* Worded as joining the conversation, never "share/repost to earn"
                (App Store 3.2.2, Meta promotion rules). */}
            {engagementActionLabel(quest.engagement_kind, quest.social_platform)}
            <FiExternalLink aria-hidden="true" />
          </a>
          <p className="ticket-body text-[12px] text-[var(--ticket-ink-faint)]">
            Thanks for engaging with us — it&apos;s recognised automatically, no
            need to come back.
          </p>
        </div>
      );
    }

    if (quest.proof_mode === "instant") {
      return (
        <div className="flex flex-col gap-2">
          {quest.action_url ? (
            <a
              href={quest.action_url}
              target="_blank"
              rel="noopener noreferrer"
              className="ticket-body flex items-center gap-1.5 text-[12px] text-[var(--ticket-ink-soft)] underline underline-offset-4"
            >
              Open the link <FiExternalLink aria-hidden="true" />
            </a>
          ) : null}
          <SwipeToComplete label="Swipe to claim" busy={busy} onComplete={submit} />
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-2">
        {quest.action_url ? (
          <a
            href={quest.action_url}
            target="_blank"
            rel="noopener noreferrer"
            className="ticket-body flex items-center gap-1.5 text-[12px] text-[var(--ticket-ink-soft)] underline underline-offset-4"
          >
            Open the link <FiExternalLink aria-hidden="true" />
          </a>
        ) : null}
        <input
          value={proof}
          onChange={(event) => setProof(event.target.value)}
          placeholder={quest.proof_label ?? "Paste your proof"}
          inputMode={quest.proof_type === "url" ? "url" : "text"}
          className="ticket-body h-11 w-full rounded-[6px] border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] px-3 text-[14px] text-[var(--ticket-ink)] placeholder:text-[var(--ticket-ink-faint)] focus:border-[var(--ticket-edge-strong)] focus:outline-none"
        />
        {quest.instructions ? (
          <p className="ticket-body text-[12px] leading-[1.45] text-[var(--ticket-ink-faint)]">
            {quest.instructions}
          </p>
        ) : null}
        <SwipeToComplete
          label="Swipe to submit"
          busy={busy}
          disabled={!proof.trim()}
          disabledReason={
            quest.proof_type === "url"
              ? "Paste your link to continue"
              : "Fill the field above to continue"
          }
          onComplete={submit}
        />
      </div>
    );
  }
}
