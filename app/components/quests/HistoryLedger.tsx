import type {
  PointTransaction,
  QuestSubmission,
} from "@/lib/types/dailyQuest";
import QuestStatusBadge from "./QuestStatusBadge";

function Ledger({
  title,
  count,
  empty,
  children,
}: {
  title: string;
  count: number;
  empty: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="ticket-eyebrow">{title}</h2>
        <span className="ticket-data text-[11px] text-[var(--ticket-ink-faint)]">
          {count} {count === 1 ? "entry" : "entries"}
        </span>
      </div>
      <div className="overflow-hidden rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)]">
        {count ? (
          <ul className="divide-y divide-[var(--ticket-rule)]">{children}</ul>
        ) : (
          <p className="ticket-body p-5 text-[13px] text-[var(--ticket-ink-faint)]">
            {empty}
          </p>
        )}
      </div>
    </section>
  );
}

/** The ledger is the one place the surface should read as records, not as cards. */
export default function HistoryLedger({
  submissions,
  transactions,
}: {
  submissions: QuestSubmission[];
  transactions: PointTransaction[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Ledger
        title="Quest submissions"
        count={submissions.length}
        empty="Nothing submitted yet."
      >
        {submissions.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-4 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="ticket-body truncate text-[14px] font-medium text-[var(--ticket-ink)]">
                {item.quest?.title}
              </p>
              <p className="ticket-data mt-0.5 text-[11px] text-[var(--ticket-ink-faint)]">
                {item.occurrence_date}
              </p>
            </div>
            <QuestStatusBadge value={item.status} />
          </li>
        ))}
      </Ledger>

      <Ledger
        title="Point ledger"
        count={transactions.length}
        empty="No point activity yet."
      >
        {transactions.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-4 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="ticket-body truncate text-[14px] font-medium text-[var(--ticket-ink)]">
                {item.reason || item.transaction_type.replaceAll("_", " ")}
              </p>
              <p className="ticket-data mt-0.5 text-[11px] text-[var(--ticket-ink-faint)]">
                {new Date(item.created_at).toLocaleString()}
              </p>
            </div>
            <span
              className={`ticket-data shrink-0 text-[14px] font-semibold ${
                item.amount > 0
                  ? "text-[var(--ticket-value)]"
                  : "text-[var(--ticket-void)]"
              }`}
            >
              {item.amount > 0 ? "+" : ""}
              {item.amount}
            </span>
          </li>
        ))}
      </Ledger>
    </div>
  );
}
