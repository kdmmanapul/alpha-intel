import type { GiveawayPhase, GiveawayStatus } from "@/lib/types/giveaway";

const styles: Record<string, { label: string; color: string; background: string }> = {
  active: { label: "Open", color: "#A2FE00", background: "rgba(162,254,0,.12)" },
  upcoming: { label: "Upcoming", color: "#60A5FA", background: "rgba(96,165,250,.12)" },
  ended: { label: "Ended", color: "#9CA3AF", background: "rgba(156,163,175,.12)" },
  cancelled: { label: "Cancelled", color: "#F87171", background: "rgba(248,113,113,.12)" },
  draft: { label: "Draft", color: "#FBBF24", background: "rgba(251,191,36,.12)" },
  published: { label: "Published", color: "#A2FE00", background: "rgba(162,254,0,.12)" },
  drawn: { label: "Drawn", color: "#C084FC", background: "rgba(192,132,252,.12)" },
  archived: { label: "Archived", color: "#9CA3AF", background: "rgba(156,163,175,.12)" },
};

export default function GiveawayStatusBadge({ value }: { value: GiveawayPhase | GiveawayStatus }) {
  const item = styles[value] ?? styles.ended;
  return <span className="inline-flex h-7 items-center rounded-md px-2.5 text-xs font-semibold" style={{ color: item.color, background: item.background, border: `1px solid ${item.color}33` }}>{item.label}</span>;
}
