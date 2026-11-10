import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiGift, FiUsers } from "react-icons/fi";
import type { GiveawayPhase, GiveawayPrize } from "@/lib/types/giveaway";
import GiveawayCountdown from "./GiveawayCountdown";
import GiveawayStatusBadge from "./GiveawayStatusBadge";

interface CardGiveaway {
  id: string;
  slug: string;
  title: string;
  description: string;
  cover_image_url: string | null;
  phase: GiveawayPhase;
  starts_at: string;
  ends_at: string;
  entry_count: number;
  current_entry_status?: string | null;
  prizes: GiveawayPrize[];
  my_ticket_count?: number;
}

/**
 * An event ticket: artwork on top, details below, and a torn-edge footer that
 * carries the count. Same stock and perforation language as a quest stub, which
 * is what makes quests and giveaways read as one system.
 */
export default function GiveawayCard({ giveaway }: { giveaway: CardGiveaway }) {
  const totalPrizes = giveaway.prizes.reduce((sum, prize) => sum + prize.quantity, 0);
  const tickets = giveaway.my_ticket_count ?? 0;

  return (
    <article
      className="ticket-stub !grid-cols-1 overflow-hidden"
      data-state={giveaway.phase === "active" ? "open" : "locked"}
      data-actionable="true"
    >
      <Link href={`/giveaways/${giveaway.slug}`} className="block">
        <div className="relative aspect-[16/9] bg-[var(--ticket-stock-sunken)]">
          <Image
            src={giveaway.cover_image_url || "/images/announcement-bg.png"}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--ticket-stock)] via-transparent to-transparent" />
          <div className="absolute left-3 top-3">
            <GiveawayStatusBadge value={giveaway.phase} />
          </div>
          {tickets > 0 && (
            <div className="ticket-data absolute right-3 top-3 rounded-[4px] border border-[var(--ticket-edge-strong)] bg-[#0D0F0A]/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ticket-value)]">
              {tickets} ticket{tickets === 1 ? "" : "s"}
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5">
          <h2 className="ticket-display mb-1.5 line-clamp-2 text-[22px] font-semibold leading-tight text-[var(--ticket-ink)]">
            {giveaway.title}
          </h2>
          <p className="ticket-body mb-4 line-clamp-2 text-[13px] leading-relaxed text-[var(--ticket-ink-soft)]">
            {giveaway.description}
          </p>

          <div className="ticket-data mb-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-[var(--ticket-ink-soft)]">
            <span className="flex items-center gap-1.5">
              <FiGift className="text-[var(--ticket-value)]" aria-hidden="true" />
              {totalPrizes} prize{totalPrizes === 1 ? "" : "s"}
            </span>
            <span className="flex items-center gap-1.5">
              <FiUsers aria-hidden="true" />
              {giveaway.entry_count} entered
            </span>
          </div>

          <div
            className="mb-3 h-px"
            style={{
              backgroundImage:
                "linear-gradient(to right, var(--ticket-rule) 0 5px, transparent 5px 10px)",
              backgroundSize: "10px 1px",
            }}
            aria-hidden="true"
          />

          <div className="ticket-data flex items-center justify-between text-[12px]">
            <span className="text-[var(--ticket-ink-faint)]">
              {giveaway.phase === "upcoming" ? (
                <GiveawayCountdown target={giveaway.starts_at} prefix="Opens in " />
              ) : giveaway.phase === "active" ? (
                <GiveawayCountdown target={giveaway.ends_at} />
              ) : (
                new Date(giveaway.ends_at).toLocaleDateString()
              )}
            </span>
            <span className="flex items-center gap-1.5 font-semibold uppercase tracking-[0.1em] text-[var(--ticket-value)]">
              View <FiArrowRight aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
