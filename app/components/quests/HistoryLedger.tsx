import type {
  PointTransaction,
  QuestSubmission,
} from "@/lib/types/dailyQuest";
import QuestStatusBadge from "./QuestStatusBadge";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2
      className="mb-3 text-lg font-bold text-white"
      style={{ fontFamily: "var(--font-space-grotesk)" }}
    >
      {children}
    </h2>
  );
}

export default function HistoryLedger({
  submissions,
  transactions,
}: {
  submissions: QuestSubmission[];
  transactions: PointTransaction[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section>
        <SectionTitle>Quest submissions</SectionTitle>
        <div className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A]">
          {submissions.length ? (
            submissions.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div>
                  <p className="font-medium text-white">{item.quest?.title}</p>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    {item.occurrence_date}
                  </p>
                </div>
                <QuestStatusBadge value={item.status} />
              </div>
            ))
          ) : (
            <p className="p-5 text-sm text-[#9CA3AF]">No submissions yet.</p>
          )}
        </div>
      </section>
      <section>
        <SectionTitle>Point ledger</SectionTitle>
        <div className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-[#1A1C1A]">
          {transactions.length ? (
            transactions.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div>
                  <p className="font-medium text-white">
                    {item.reason || item.transaction_type.replaceAll("_", " ")}
                  </p>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`font-bold ${item.amount > 0 ? "text-[#A2FE00]" : "text-[#F87171]"}`}
                >
                  {item.amount > 0 ? "+" : ""}
                  {item.amount}
                </span>
              </div>
            ))
          ) : (
            <p className="p-5 text-sm text-[#9CA3AF]">No point activity yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
