/** A labelled run of stubs. The rule and count read as a printed section head. */
export default function QuestSection({
  label,
  count,
  children,
}: {
  label: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-6 last:mb-0">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="ticket-eyebrow shrink-0">{label}</h2>
        <span
          className="h-px flex-1"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--ticket-rule) 0 5px, transparent 5px 10px)",
            backgroundSize: "10px 1px",
          }}
          aria-hidden="true"
        />
        {count !== undefined ? (
          <span className="ticket-data shrink-0 text-[11px] text-[var(--ticket-ink-faint)]">
            {count}
          </span>
        ) : null}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">{children}</div>
    </section>
  );
}
