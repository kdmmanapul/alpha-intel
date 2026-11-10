import TicketChip from "./ticket/TicketChip";

const TONES: Record<string, "neutral" | "value" | "warn" | "void"> = {
  accepted: "value",
  fulfilled: "value",
  approved: "warn",
  pending: "warn",
  pending_review: "warn",
  rejected: "void",
  cancelled: "void",
};

export default function QuestStatusBadge({ value }: { value: string }) {
  return (
    <TicketChip tone={TONES[value] ?? "neutral"}>
      {value.replaceAll("_", " ")}
    </TicketChip>
  );
}
