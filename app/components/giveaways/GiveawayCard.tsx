import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiGift, FiUsers } from "react-icons/fi";
import type { GiveawayPhase, GiveawayPrize } from "@/lib/types/giveaway";
import GiveawayCountdown from "./GiveawayCountdown";
import GiveawayStatusBadge from "./GiveawayStatusBadge";

interface CardGiveaway {
  id: string; slug: string; title: string; description: string; cover_image_url: string | null;
  phase: GiveawayPhase; starts_at: string; ends_at: string; entry_count: number;
  current_entry_status?: string | null; prizes: GiveawayPrize[];
}

export default function GiveawayCard({ giveaway }: { giveaway: CardGiveaway }) {
  const totalPrizes = giveaway.prizes.reduce((sum, prize) => sum + prize.quantity, 0);
  return (
    <article className="overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A] transition-colors hover:border-[#A2FE00]/30">
      <Link href={`/giveaways/${giveaway.slug}`} className="block">
        <div className="relative aspect-[16/9] bg-[#101210]">
          <Image src={giveaway.cover_image_url || "/images/announcement-bg.png"} alt="" fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141614] via-transparent to-transparent" />
          <div className="absolute left-4 top-4"><GiveawayStatusBadge value={giveaway.phase} /></div>
          {giveaway.current_entry_status && <div className="absolute right-4 top-4 rounded-md border border-white/10 bg-black/70 px-2.5 py-1 text-xs text-white">Your entry: {giveaway.current_entry_status.replace("_", " ")}</div>}
        </div>
        <div className="p-5">
          <h2 className="mb-2 line-clamp-2 text-xl font-bold text-[#F3F4F6]" style={{ fontFamily: "var(--font-space-grotesk)" }}>{giveaway.title}</h2>
          <p className="mb-5 line-clamp-2 text-sm leading-6 text-[#9CA3AF]">{giveaway.description}</p>
          <div className="mb-5 grid grid-cols-2 gap-3 text-sm text-[#D1D5DB]">
            <span className="flex items-center gap-2"><FiGift className="text-[#A2FE00]" /> {totalPrizes} prize{totalPrizes === 1 ? "" : "s"}</span>
            <span className="flex items-center gap-2"><FiUsers className="text-[#60A5FA]" /> {giveaway.entry_count} entries</span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-sm">
            <span className="text-[#9CA3AF]">{giveaway.phase === "upcoming" ? <GiveawayCountdown target={giveaway.starts_at} prefix="Opens in " /> : giveaway.phase === "active" ? <GiveawayCountdown target={giveaway.ends_at} /> : new Date(giveaway.ends_at).toLocaleDateString()}</span>
            <span className="flex items-center gap-1.5 font-semibold text-[#A2FE00]">View <FiArrowRight /></span>
          </div>
        </div>
      </Link>
    </article>
  );
}
