"use client";

import { FiCheck, FiExternalLink, FiFacebook, FiInstagram, FiLink } from "react-icons/fi";
import type { GiveawayBonusAction, SocialPlatform } from "@/lib/types/giveaway";
import TicketChip from "@/app/components/quests/ticket/TicketChip";

const PLATFORM = {
  facebook: { name: "Facebook", icon: FiFacebook },
  instagram: { name: "Instagram", icon: FiInstagram },
} as const;

const VERB = {
  comment: "Comment on the post",
  // "Engage with us" wording, never "share/repost for extra entries" (Meta
  // promotion rules, App Store 3.2.2). See lib/constants/socialEngagement.ts.
  tagged_repost: "Mention us in your own post",
} as const;

/**
 * Extra Raffle Tickets. Each of these is verified by the platform itself, so the
 * member acts on Facebook or Instagram and the ticket appears here on its own —
 * there is nothing to submit and nothing to prove.
 */
export default function BonusActionList({
  actions,
  earnedIds,
  hasEntry,
  linkedPlatforms,
  onLinkAccount,
}: {
  actions: GiveawayBonusAction[];
  earnedIds: string[];
  hasEntry: boolean;
  linkedPlatforms: SocialPlatform[];
  onLinkAccount: (platform: SocialPlatform) => void;
}) {
  if (!actions.length) return null;
  const earned = new Set(earnedIds);

  return (
    <section className="rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-4 sm:p-5">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <h2 className="ticket-display text-[21px] font-semibold text-[var(--ticket-ink)]">
          Earn more tickets
        </h2>
        <span className="ticket-data text-[12px] text-[var(--ticket-value)]">
          {earned.size}/{actions.length}
        </span>
      </div>
      <p className="ticket-body mb-4 text-[13px] leading-relaxed text-[var(--ticket-ink-soft)]">
        {hasEntry
          ? "Each one adds a ticket to the draw. We spot them automatically — no proof, no waiting."
          : "Enter first, then these become available."}
      </p>

      <ul className="flex flex-col gap-2">
        {actions.map((action) => {
          const platform = PLATFORM[action.social_platform];
          const Icon = platform.icon;
          const isEarned = earned.has(action.id);
          const needsLink = !linkedPlatforms.includes(action.social_platform);

          return (
            <li
              key={action.id}
              className={`flex items-center gap-3 rounded-[6px] border px-3 py-2.5 ${
                isEarned
                  ? "border-[var(--ticket-edge-strong)] bg-[var(--ticket-value-dim)]"
                  : "border-[var(--ticket-rule)]"
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] ${
                  isEarned
                    ? "bg-[var(--ticket-value)] text-[#0D0F0A]"
                    : "border border-[var(--ticket-rule)] text-[var(--ticket-ink-faint)]"
                }`}
              >
                {isEarned ? <FiCheck aria-hidden="true" /> : <Icon aria-hidden="true" />}
              </span>

              <div className="min-w-0 flex-1">
                <p className="ticket-body truncate text-[14px] font-medium text-[var(--ticket-ink)]">
                  {action.title}
                </p>
                <p className="ticket-data text-[11px] text-[var(--ticket-ink-faint)]">
                  {VERB[action.engagement_kind]} · {platform.name}
                </p>
              </div>

              {isEarned ? (
                <TicketChip tone="value">+1 ticket</TicketChip>
              ) : !hasEntry ? (
                <TicketChip>Locked</TicketChip>
              ) : needsLink ? (
                <button
                  type="button"
                  onClick={() => onLinkAccount(action.social_platform)}
                  className="ticket-data flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] border border-[var(--ticket-edge)] px-2.5 text-[11px] uppercase tracking-[0.1em] text-[var(--ticket-value)]"
                >
                  <FiLink aria-hidden="true" /> Link
                </button>
              ) : (
                <a
                  href={action.target_post_url ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ticket-data flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] bg-[var(--ticket-value)] px-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0D0F0A]"
                >
                  Go <FiExternalLink aria-hidden="true" />
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
