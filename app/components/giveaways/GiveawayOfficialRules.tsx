import Link from "next/link";

/**
 * Fixed sponsorship notice required for giveaways in the App Store (guideline
 * 5.3) and Google Play. It is shown with every giveaway's official rules and
 * must not be editable per giveaway.
 */
export const GIVEAWAY_SPONSOR_DISCLAIMER =
  "No purchase necessary. Void where prohibited. Sponsored by Alpha Intel. Apple Inc. and Google LLC are not sponsors of, and are not involved in, this giveaway in any way.";

const LEGACY_RULES_FALLBACK =
  "Clear every required task and keep your verified member status through the draw.";

/** The giveaway's official rules plus the fixed sponsorship notice. */
export default function GiveawayOfficialRules({ rules }: { rules: string | null | undefined }) {
  const text = rules?.trim();
  return (
    <section
      id="official-rules"
      aria-labelledby="official-rules-heading"
      className="scroll-mt-24 rounded-[var(--ticket-radius)] border border-[var(--ticket-rule)] bg-[var(--ticket-stock)] p-4 sm:p-5"
    >
      <h2 id="official-rules-heading" className="ticket-display mb-3 text-[21px] font-semibold">
        Official rules
      </h2>
      <p className="ticket-body whitespace-pre-wrap text-[13px] leading-relaxed text-[var(--ticket-ink-soft)]">
        {text || LEGACY_RULES_FALLBACK}
      </p>
      <p className="ticket-body mt-4 border-t border-[var(--ticket-rule)] pt-3 text-[12px] leading-relaxed text-[var(--ticket-ink-faint)]">
        {GIVEAWAY_SPONSOR_DISCLAIMER} The Alpha Intel{" "}
        <Link href="/terms-of-use#giveaways" className="text-[var(--ticket-value)] hover:underline">
          Terms of Use
        </Link>{" "}
        also apply.
      </p>
    </section>
  );
}

/** One-paragraph version of the notice for places near the entry button. */
export function GiveawaySponsorNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`ticket-body text-[11px] leading-relaxed text-[var(--ticket-ink-faint)] ${className}`}>
      {GIVEAWAY_SPONSOR_DISCLAIMER}{" "}
      <a href="#official-rules" className="text-[var(--ticket-value)] hover:underline">
        Read the official rules
      </a>
      .
    </p>
  );
}
