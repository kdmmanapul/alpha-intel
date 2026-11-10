"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FiArrowLeft, FiGift, FiUsers } from "react-icons/fi";
import GiveawayCountdown from "@/app/components/giveaways/GiveawayCountdown";
import GiveawayStatusBadge from "@/app/components/giveaways/GiveawayStatusBadge";
import BonusActionList from "@/app/components/giveaways/BonusActionList";
import GiveawayEntryPanel from "@/app/components/giveaways/GiveawayEntryPanel";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import LoginModalContent from "@/app/components/modal/LoginModal";
import SocialLinkSheet from "@/app/components/quests/SocialLinkSheet";
import TicketStackProvider, {
  useTicketStack,
} from "@/app/components/quests/ticket/TicketStackProvider";
import TickingNumber from "@/app/components/quests/ticket/TickingNumber";
import { useSocialLinks } from "@/lib/hooks/useSocialLinks";
import type { GiveawayDetail, SocialPlatform } from "@/lib/types/giveaway";

export default function GiveawayDetailPage() {
  return (
    <TicketStackProvider>
      <GiveawayDetailView />
    </TicketStackProvider>
  );
}

function GiveawayDetailView() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading, hasVerifiedDiscordRole } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const { tearTicket, registerTarget } = useTicketStack();

  const [giveaway, setGiveaway] = useState<GiveawayDetail | null>(null);
  const [proofs, setProofs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const ticketBadgeRef = useRef<HTMLSpanElement | null>(null);
  const lastTicketCount = useRef<number | null>(null);
  const linksQuery = useSocialLinks(user?.id ?? null, Boolean(user));

  const load = useCallback(async () => {
    const response = await fetch(`/api/giveaways/${id}`, { cache: "no-store" });
    if (response.ok) {
      const body: GiveawayDetail = await response.json();
      setGiveaway(body);
      setProofs(
        Object.fromEntries(
          (body.current_entry?.submissions ?? []).map((item) => [
            item.task_id,
            item.proof_text ?? "",
          ]),
        ),
      );
    } else {
      setGiveaway(null);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    registerTarget(ticketBadgeRef.current);
    return () => registerTarget(null);
  }, [registerTarget, giveaway]);

  // Tickets are minted server-side the moment Meta confirms an engagement, so the
  // page watches for them rather than waiting for the member to do anything.
  useEffect(() => {
    if (!giveaway?.current_entry || giveaway.phase !== "active") return;
    const timer = window.setInterval(() => void load(), 15_000);
    return () => window.clearInterval(timer);
  }, [giveaway?.current_entry, giveaway?.phase, load]);

  useEffect(() => {
    const count = giveaway?.my_ticket_count ?? 0;
    const previous = lastTicketCount.current;
    lastTicketCount.current = count;
    // A ticket that arrived while the member was watching earns the tear.
    if (previous !== null && count > previous) {
      tearTicket(ticketBadgeRef.current?.getBoundingClientRect() ?? null);
    }
  }, [giveaway?.my_ticket_count, tearTicket]);

  const winner = useMemo(
    // Public winner rows omit entry_id; the server flags the member's own win.
    () =>
      giveaway?.winners.find(
        (item) =>
          item.is_mine &&
          !["replaced", "disqualified", "expired"].includes(item.status),
      ),
    [giveaway],
  );

  const openLinkSheet = useCallback(
    (platform: SocialPlatform) => {
      openModal({
        component: (
          <SocialLinkSheet platform={platform} userId={user?.id ?? null} onDone={closeModal} />
        ),
        maxWidth: "440px",
      });
    },
    [closeModal, openModal, user?.id],
  );

  const submitEntry = async () => {
    if (!giveaway) return;
    setBusy(true);
    setMessage(null);
    const response = await fetch(`/api/giveaways/${giveaway.id}/entry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submissions: giveaway.tasks.map((task) => ({
          task_id: task.id,
          proof_text: proofs[task.id] || null,
        })),
      }),
    });
    const body = await response.json();
    setMessage({
      type: response.ok ? "success" : "error",
      text: response.ok ? "You're entered. Your first ticket is in." : body.error || "Could not enter",
    });
    if (response.ok) await load();
    setBusy(false);
  };

  const withdraw = async () => {
    if (!giveaway) return;
    if (!window.confirm("Withdraw your entry? You can re-enter while this stays open.")) return;
    setBusy(true);
    const response = await fetch(`/api/giveaways/${giveaway.id}/entry`, { method: "DELETE" });
    const body = await response.json();
    setMessage({
      type: response.ok ? "success" : "error",
      text: response.ok ? "Entry withdrawn." : body.error || "Could not withdraw",
    });
    if (response.ok) await load();
    setBusy(false);
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-base)] p-8">
        <div className="mx-auto h-[520px] max-w-[1100px] animate-pulse rounded-[var(--ticket-radius)] bg-[var(--ticket-stock)]" />
      </div>
    );
  }

  if (!giveaway) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[var(--color-bg-base)] text-[var(--ticket-ink)]">
        <h1 className="ticket-display text-[28px] font-semibold">Giveaway not found</h1>
        <Link href="/giveaways" className="ticket-data mt-4 text-[12px] uppercase tracking-[0.12em] text-[var(--ticket-value)]">
          Back to giveaways
        </Link>
      </div>
    );
  }

  const linkedPlatforms = (linksQuery.data?.links ?? []).map((link) => link.platform);

  return (
    <main className="min-h-screen bg-[var(--color-bg-base)] px-4 py-6 text-[var(--ticket-ink)] lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1160px]">
        <Link
          href="/giveaways"
          className="ticket-data mb-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[var(--ticket-ink-faint)] transition-colors hover:text-[var(--ticket-ink)]"
        >
          <FiArrowLeft aria-hidden="true" /> All giveaways
        </Link>

        <section className="relative mb-6 overflow-hidden rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock-sunken)]">
          <div className="relative min-h-[320px] lg:min-h-[420px]">
            <Image
              src={giveaway.cover_image_url || "/images/announcement-bg.png"}
              alt=""
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--ticket-stock-sunken)] via-[var(--ticket-stock-sunken)]/70 to-transparent" />
          </div>
          <div className="absolute inset-x-0 bottom-0 p-5 lg:p-8">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <GiveawayStatusBadge value={giveaway.phase} />
              {giveaway.current_entry ? (
                <span
                  ref={ticketBadgeRef}
                  className="ticket-data inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--ticket-edge-strong)] bg-[#0D0F0A]/80 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ticket-value)]"
                >
                  <TickingNumber value={giveaway.my_ticket_count ?? 0} />
                  {(giveaway.my_ticket_count ?? 0) === 1 ? "ticket" : "tickets"}
                </span>
              ) : null}
            </div>
            <h1 className="ticket-display max-w-4xl text-[34px] font-bold leading-[0.98] tracking-[-0.01em] lg:text-[54px]">
              {giveaway.title}
            </h1>
            <p className="ticket-body mt-3 max-w-3xl text-[14px] leading-relaxed text-[var(--ticket-ink-soft)]">
              {giveaway.description}
            </p>
            <div className="ticket-data mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-[var(--ticket-ink-soft)]">
              <span className="flex items-center gap-2">
                <FiUsers className="text-[var(--ticket-value)]" aria-hidden="true" />
                {giveaway.entry_count} entered
              </span>
              <span>
                {giveaway.phase === "active" ? (
                  <GiveawayCountdown target={giveaway.ends_at} />
                ) : giveaway.phase === "upcoming" ? (
                  <GiveawayCountdown target={giveaway.starts_at} prefix="Opens in " />
                ) : (
                  `Ended ${new Date(giveaway.ends_at).toLocaleString()}`
                )}
              </span>
            </div>
          </div>
        </section>

        {winner && (
          <section className="mb-5 rounded-[var(--ticket-radius)] border border-[var(--ticket-edge-strong)] bg-[var(--ticket-value-dim)] p-5">
            <div className="flex items-start gap-3">
              <FiGift className="mt-1 text-[22px] text-[var(--ticket-value)]" aria-hidden="true" />
              <div>
                <p className="ticket-eyebrow !text-[var(--ticket-value)]">You won</p>
                <h2 className="ticket-display mt-1 text-[22px] font-semibold">
                  {winner.prize?.title}
                </h2>
                <p className="ticket-body mt-2.5 whitespace-pre-wrap text-[13px] leading-relaxed text-[var(--ticket-ink-soft)]">
                  {giveaway.claim_instructions ||
                    "An Alpha Intel admin will reach you using your profile details."}
                </p>
              </div>
            </div>
          </section>
        )}

        {message && (
          <div
            className={`ticket-body mb-5 rounded-[6px] border px-4 py-3 text-[13px] ${
              message.type === "success"
                ? "border-[var(--ticket-edge-strong)] bg-[var(--ticket-value-dim)] text-[var(--ticket-value)]"
                : "border-[rgba(248,113,113,0.3)] bg-[rgba(248,113,113,0.06)] text-[var(--ticket-void)]"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-5">
            <BonusActionList
              actions={giveaway.bonus_actions ?? []}
              earnedIds={giveaway.my_bonus_action_ids ?? []}
              hasEntry={giveaway.current_entry?.status === "eligible"}
              linkedPlatforms={linkedPlatforms}
              onLinkAccount={openLinkSheet}
            />

            <section className="rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-4 sm:p-5">
              <h2 className="ticket-display mb-4 text-[21px] font-semibold">Prizes</h2>
              <ul className="flex flex-col">
                {giveaway.prizes.map((prize) => (
                  <li
                    key={prize.id}
                    className="flex items-start justify-between gap-4 border-b border-[var(--ticket-rule)] py-3 first:pt-0 last:border-0 last:pb-0"
                  >
                    <div>
                      <h3 className="ticket-body text-[14px] font-medium text-[var(--ticket-ink)]">
                        {prize.title}
                      </h3>
                      {prize.description && (
                        <p className="ticket-body mt-1 text-[12px] leading-relaxed text-[var(--ticket-ink-soft)]">
                          {prize.description}
                        </p>
                      )}
                    </div>
                    <span className="ticket-data shrink-0 text-[11px] uppercase tracking-[0.1em] text-[var(--ticket-ink-faint)]">
                      {prize.quantity} winner{prize.quantity === 1 ? "" : "s"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-4 sm:p-5">
              <h2 className="ticket-display mb-3 text-[21px] font-semibold">Rules</h2>
              <p className="ticket-body whitespace-pre-wrap text-[13px] leading-relaxed text-[var(--ticket-ink-soft)]">
                {giveaway.rules ||
                  "Clear every required task and keep your verified member status through the draw."}
              </p>
            </section>

            {giveaway.winners.length > 0 && (
              <section className="rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-4 sm:p-5">
                <h2 className="ticket-display mb-3 text-[21px] font-semibold">Winners</h2>
                <ul className="divide-y divide-[var(--ticket-rule)]">
                  {giveaway.winners.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-4 py-2.5">
                      <div>
                        <p className="ticket-body text-[14px] font-medium text-[var(--ticket-ink)]">
                          {item.masked_name}
                        </p>
                        <p className="ticket-data text-[11px] text-[var(--ticket-ink-faint)]">
                          {item.prize?.title}
                        </p>
                      </div>
                      <span className="ticket-data text-[11px] uppercase tracking-[0.1em] text-[var(--ticket-value)]">
                        {item.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <GiveawayEntryPanel
            giveaway={giveaway}
            signedIn={Boolean(user)}
            verified={hasVerifiedDiscordRole}
            proofs={proofs}
            busy={busy}
            onProofChange={(taskId, value) =>
              setProofs((current) => ({ ...current, [taskId]: value }))
            }
            onSubmit={() => void submitEntry()}
            onWithdraw={() => void withdraw()}
            onSignIn={() =>
              openModal({
                component: <LoginModalContent onClose={closeModal} />,
                maxWidth: "440px",
              })
            }
          />
        </div>
      </div>
    </main>
  );
}
