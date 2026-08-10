const styles: Record<string, string> = {
  accepted: "border-[#A2FE00]/30 text-[#A2FE00]",
  fulfilled: "border-[#A2FE00]/30 text-[#A2FE00]",
  pending_review: "border-amber-400/30 text-amber-300",
  pending: "border-amber-400/30 text-amber-300",
  approved: "border-amber-400/30 text-amber-300",
  rejected: "border-red-400/30 text-red-300",
  cancelled: "border-red-400/30 text-red-300",
};

export default function QuestStatusBadge({ value }: { value: string }) {
  const tone = styles[value] ?? "border-white/20 text-[#9CA3AF]";
  return (
    <span
      className={`shrink-0 rounded border bg-black/30 px-2 py-1 text-[11px] font-semibold capitalize ${tone}`}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}
