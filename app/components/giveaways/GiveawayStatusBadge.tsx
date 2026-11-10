import type { GiveawayPhase, GiveawayStatus } from "@/lib/types/giveaway";
import TicketChip from "@/app/components/quests/ticket/TicketChip";

type Tone = "neutral" | "value" | "warn" | "void";

const LABELS: Record<string, { label: string; tone: Tone }> = {
  active: { label: "Open", tone: "value" },
  upcoming: { label: "Upcoming", tone: "neutral" },
  ended: { label: "Ended", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "void" },
  draft: { label: "Draft", tone: "warn" },
  published: { label: "Published", tone: "value" },
  drawn: { label: "Drawn", tone: "value" },
  archived: { label: "Archived", tone: "neutral" },
};

export default function GiveawayStatusBadge({
  value,
}: {
  value: GiveawayPhase | GiveawayStatus;
}) {
  const item = LABELS[value] ?? LABELS.ended;
  return <TicketChip tone={item.tone}>{item.label}</TicketChip>;
}
