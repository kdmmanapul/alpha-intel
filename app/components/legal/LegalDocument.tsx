import Link from "next/link";
import type { ReactNode } from "react";

const font = "var(--font-space-grotesk), system-ui, sans-serif";

export interface LegalTocItem {
  id: string;
  title: string;
}

interface LegalDocumentProps {
  eyebrow?: string;
  title: string;
  /** ISO date, e.g. "2026-11-11". */
  lastUpdated: string;
  intro?: ReactNode;
  toc?: LegalTocItem[];
  children: ReactNode;
}

/** Readable long-form layout shared by the privacy policy, terms and deletion pages. */
export default function LegalDocument({ eyebrow = "Legal", title, lastUpdated, intro, toc, children }: LegalDocumentProps) {
  return (
    <main className="min-h-screen bg-[#141614] px-4 py-10 lg:px-8 lg:py-14" style={{ fontFamily: font }}>
      <article className="mx-auto w-full max-w-[760px]">
        <header className="mb-10 border-b border-white/10 pb-8">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[#A2FE00]">{eyebrow}</p>
          <h1 className="text-3xl font-bold leading-tight text-[#F3F4F6] sm:text-4xl">{title}</h1>
          <p className="mt-3 text-sm text-[#9CA3AF]">
            Last updated: <time dateTime={lastUpdated}>{formatLegalDate(lastUpdated)}</time>
          </p>
          {intro && <div className="mt-6 space-y-4 text-[15px] leading-7 text-[#D1D5DB]">{intro}</div>}
        </header>

        {toc && toc.length > 0 && (
          <nav aria-label="Contents" className="mb-10 rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#9CA3AF]">Contents</p>
            <ol className="grid list-decimal gap-1.5 pl-5 text-sm text-[#D1D5DB] sm:grid-cols-2 sm:gap-x-8">
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="hover:text-[#A2FE00] hover:underline">
                    {item.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="space-y-10">{children}</div>

        <footer className="mt-14 border-t border-white/10 pt-6 text-sm text-[#9CA3AF]">
          <p>
            Questions? Email{" "}
            <a href="mailto:team@alphaintelmedia.com" className="text-[#A2FE00] hover:underline">
              team@alphaintelmedia.com
            </a>{" "}
            or use our <Link href="/contact-us" className="text-[#A2FE00] hover:underline">contact form</Link>.
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/privacy-policy" className="hover:text-[#F3F4F6]">Privacy Policy</Link>
            <Link href="/terms-of-use" className="hover:text-[#F3F4F6]">Terms of Use</Link>
            <Link href="/account-deletion" className="hover:text-[#F3F4F6]">Account deletion</Link>
          </p>
        </footer>
      </article>
    </main>
  );
}

export function LegalSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="mb-4 text-xl font-semibold text-[#F3F4F6] sm:text-2xl">{title}</h2>
      <div className="legal-prose space-y-4 text-[15px] leading-7 text-[#D1D5DB]">{children}</div>
    </section>
  );
}

export function LegalSubheading({ children }: { children: ReactNode }) {
  return <h3 className="pt-2 text-base font-semibold text-[#F3F4F6]">{children}</h3>;
}

export function LegalList({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5 marker:text-[#A2FE00]">{children}</ul>;
}

export function LegalLink({ href, children }: { href: string; children: ReactNode }) {
  const external = /^(https?:|mailto:)/.test(href);
  return external ? (
    <a href={href} className="text-[#A2FE00] underline-offset-2 hover:underline" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  ) : (
    <Link href={href} className="text-[#A2FE00] underline-offset-2 hover:underline">
      {children}
    </Link>
  );
}

/** "2026-11-11" -> "11 November 2026", independent of the server's locale/timezone. */
function formatLegalDate(isoDate: string) {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
}
