"use client";

import { useEffect, useState } from "react";
import {
  FiCheck,
  FiCopy,
  FiExternalLink,
  FiFacebook,
  FiInstagram,
} from "react-icons/fi";
import type { SocialPlatform } from "@/lib/types/dailyQuest";
import {
  useSocialLinks,
  useStartSocialLink,
} from "@/lib/hooks/useSocialLinks";

const PLATFORM = {
  facebook: { name: "Facebook", icon: FiFacebook, verb: "comment" },
  instagram: { name: "Instagram", icon: FiInstagram, verb: "comment" },
} as const;

function Countdown({ expiresAt }: { expiresAt: string }) {
  const [left, setLeft] = useState(() =>
    Math.max(0, new Date(expiresAt).getTime() - Date.now()),
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLeft(Math.max(0, new Date(expiresAt).getTime() - Date.now()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const minutes = Math.floor(left / 60_000);
  const seconds = Math.floor((left % 60_000) / 1000);
  return (
    <span className="ticket-data text-[11px] text-[var(--ticket-ink-faint)]">
      {left > 0
        ? `Expires in ${minutes}:${String(seconds).padStart(2, "0")}`
        : "Expired — get a new code"}
    </span>
  );
}

function Step({ index, title, children }: { index: number; title: string; children?: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[22px_1fr] gap-3">
      <span className="ticket-data mt-0.5 flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[var(--ticket-rule)] text-[10px] text-[var(--ticket-ink-faint)]">
        {index}
      </span>
      <div className="min-w-0">
        <p className="ticket-body text-[14px] font-medium text-[var(--ticket-ink)]">
          {title}
        </p>
        {children ? <div className="mt-2">{children}</div> : null}
      </div>
    </li>
  );
}

/**
 * One-time account linking.
 *
 * The member comments a short code on a single pinned post. That is the only
 * place a code ever appears publicly — every later engagement credits silently,
 * so campaign posts never fill up with codes.
 */
export default function SocialLinkSheet({
  platform,
  userId,
  onDone,
}: {
  platform: SocialPlatform;
  userId: string | null;
  onDone: () => void;
}) {
  const meta = PLATFORM[platform];
  const Icon = meta.icon;
  const linksQuery = useSocialLinks(userId);
  const startLink = useStartSocialLink(userId);
  const [copied, setCopied] = useState(false);

  const linked = linksQuery.data?.links.find((link) => link.platform === platform);
  const postUrl =
    startLink.data?.link_post_url ?? linksQuery.data?.linkPostUrls?.[platform] ?? null;

  useEffect(() => {
    setCopied(false);
  }, [startLink.data?.code]);

  const copy = async () => {
    if (!startLink.data?.code) return;
    try {
      await navigator.clipboard.writeText(startLink.data.code);
      setCopied(true);
    } catch {
      // Clipboard access can be denied; the code is on screen to type either way.
      setCopied(false);
    }
  };

  if (linked) {
    return (
      <div className="p-6 text-center">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--ticket-edge-strong)] bg-[var(--ticket-value-dim)] text-[var(--ticket-value)]">
          <FiCheck size={22} aria-hidden="true" />
        </span>
        <h2 className="ticket-display text-[22px] font-semibold text-[var(--ticket-ink)]">
          {meta.name} linked
        </h2>
        <p className="ticket-body mt-2 text-[13px] text-[var(--ticket-ink-soft)]">
          {linked.username ? `@${linked.username} is connected. ` : ""}
          From now on you just engage — we credit you automatically, no code needed.
        </p>
        <button
          type="button"
          onClick={onDone}
          className="ticket-display mt-5 h-11 w-full rounded-[6px] bg-[var(--ticket-value)] text-[16px] font-semibold text-[#0D0F0A]"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)] text-[var(--ticket-value)]">
          <Icon size={18} aria-hidden="true" />
        </span>
        <div>
          <h2 className="ticket-display text-[21px] font-semibold leading-tight text-[var(--ticket-ink)]">
            Link your {meta.name}
          </h2>
          <p className="ticket-body text-[12px] text-[var(--ticket-ink-faint)]">
            Once only. Takes about a minute.
          </p>
        </div>
      </div>

      <ol className="flex flex-col gap-4">
        <Step index={1} title="Get your code">
          {startLink.data ? (
            <div className="flex items-center gap-2">
              <code className="ticket-data flex-1 rounded-[5px] border border-[var(--ticket-edge-strong)] bg-[var(--ticket-value-dim)] px-3 py-2.5 text-[18px] font-semibold tracking-[0.12em] text-[var(--ticket-value)]">
                {startLink.data.code}
              </code>
              <button
                type="button"
                onClick={copy}
                aria-label="Copy your link code"
                className="flex h-[46px] w-[46px] items-center justify-center rounded-[5px] border border-[var(--ticket-rule)] text-[var(--ticket-ink-soft)] transition-colors hover:text-[var(--ticket-ink)]"
              >
                {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => startLink.mutate(platform)}
              disabled={startLink.isPending}
              className="ticket-display h-11 w-full rounded-[6px] bg-[var(--ticket-value)] text-[16px] font-semibold text-[#0D0F0A] disabled:opacity-40"
            >
              {startLink.isPending ? "Getting your code…" : "Get my code"}
            </button>
          )}
          {startLink.data ? <div className="mt-2"><Countdown expiresAt={startLink.data.expires_at} /></div> : null}
          {startLink.error ? (
            <p className="ticket-body mt-2 text-[12px] text-[var(--ticket-void)]">
              {(startLink.error as Error).message}
            </p>
          ) : null}
        </Step>

        <Step index={2} title={`Comment it on our ${meta.name} linking post`}>
          {postUrl ? (
            <a
              href={postUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ticket-display flex h-11 w-full items-center justify-center gap-2 rounded-[6px] border border-[var(--ticket-edge)] text-[16px] font-semibold text-[var(--ticket-value)]"
            >
              Open the post <FiExternalLink aria-hidden="true" />
            </a>
          ) : (
            <p className="ticket-body text-[12px] text-[var(--ticket-ink-faint)]">
              The linking post isn&apos;t set up yet. Check back shortly.
            </p>
          )}
        </Step>

        <Step index={3} title="That's it — we'll spot it within seconds">
          <p className="ticket-body text-[12px] text-[var(--ticket-ink-faint)]">
            This screen updates itself once your comment lands. Anything you
            already commented on our posts gets credited too.
          </p>
        </Step>
      </ol>

      <button
        type="button"
        onClick={onDone}
        className="ticket-data mt-5 h-10 w-full rounded-[6px] border border-[var(--ticket-rule)] text-[11px] uppercase tracking-[0.14em] text-[var(--ticket-ink-faint)] transition-colors hover:text-[var(--ticket-ink)]"
      >
        Close
      </button>
    </div>
  );
}
