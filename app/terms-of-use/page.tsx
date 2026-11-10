// DRAFT PENDING LEGAL REVIEW. These terms were drafted from what the Service
// actually does (as of 2026-11-11) and have not been reviewed by a lawyer.
// Before relying on them, have counsel confirm in particular: the governing
// law and venue (Philippines, inferred from the Asia/Manila business day used
// by quests and leaderboards), the liability cap and its currency, the
// consumer-law carve-outs, the points/rewards wording, and the giveaway
// sponsorship and "no purchase necessary" wording for each target country.
import type { Metadata } from "next";
import LegalDocument, {
  LegalLink,
  LegalList,
  LegalSection,
  type LegalTocItem,
} from "@/app/components/legal/LegalDocument";

export const metadata: Metadata = {
  title: "Terms of Use | Alpha Intel",
  description:
    "The terms that apply when you use Alpha Intel: eligibility, acceptable use, points and rewards, giveaways, disclaimers and how to contact us.",
  alternates: { canonical: "/terms-of-use" },
};

const LAST_UPDATED = "2026-11-11";

const toc: LegalTocItem[] = [
  { id: "agreement", title: "Agreement" },
  { id: "eligibility", title: "Eligibility" },
  { id: "accounts", title: "Your account" },
  { id: "not-advice", title: "Not financial advice" },
  { id: "membership", title: "Membership features" },
  { id: "acceptable-use", title: "Acceptable use" },
  { id: "your-content", title: "Your content" },
  { id: "points", title: "Points and rewards" },
  { id: "giveaways", title: "Giveaways" },
  { id: "third-parties", title: "Third-party platforms" },
  { id: "ip", title: "Our content" },
  { id: "termination", title: "Suspension and termination" },
  { id: "disclaimers", title: "Disclaimers" },
  { id: "liability", title: "Limitation of liability" },
  { id: "indemnity", title: "Indemnity" },
  { id: "law", title: "Governing law" },
  { id: "app-stores", title: "App store terms" },
  { id: "changes", title: "Changes" },
  { id: "contact", title: "Contact" },
];

export default function TermsOfUsePage() {
  return (
    <LegalDocument
      title="Terms of Use"
      lastUpdated={LAST_UPDATED}
      toc={toc}
      intro={
        <p>
          These terms are an agreement between you and Alpha Intel (&quot;Alpha Intel&quot;,
          &quot;we&quot;, &quot;us&quot;) for your use of the Alpha Intel website and mobile apps
          (the &quot;Service&quot;). Please read them carefully. Our{" "}
          <LegalLink href="/privacy-policy">Privacy Policy</LegalLink> explains how we handle your
          personal data.
        </p>
      }
    >
      <LegalSection id="agreement" title="1. Agreement">
        <p>
          By creating an account or using the Service you agree to these terms. If you do not agree,
          do not use the Service.
        </p>
      </LegalSection>

      <LegalSection id="eligibility" title="2. Eligibility">
        <p>
          You must be at least 18 years old, and old enough to form a binding contract where you
          live, to use the Service. By using it you confirm that you meet these requirements, that
          you are not barred from using the Service under any applicable law, and that using it and
          taking part in its giveaways is lawful where you live. You may hold only one account.
        </p>
      </LegalSection>

      <LegalSection id="accounts" title="3. Your account">
        <p>
          Keep your sign-in details secure and accurate. You are responsible for activity on your
          account. Tell us promptly at{" "}
          <LegalLink href="mailto:team@alphaintelmedia.com">team@alphaintelmedia.com</LegalLink> if
          you believe your account has been accessed without your permission. You can delete your
          account at any time; see our{" "}
          <LegalLink href="/account-deletion">account deletion page</LegalLink>.
        </p>
      </LegalSection>

      <LegalSection id="not-advice" title="4. Not financial or investment advice">
        <p>
          The Service contains articles, research, courses, trade logs, live events and community
          content about cryptocurrency and other markets. All of it is for general information and
          education only. Nothing in the Service is financial, investment, legal or tax advice, a
          recommendation or an offer to buy or sell any asset, and nothing in it takes your personal
          circumstances into account.
        </p>
        <p>
          Trading cryptocurrencies, especially with leverage, is highly risky and you can lose all
          of the money you put in. Past performance, including trades shown by Alpha Intel or by
          other members, does not indicate future results. Make your own decisions and, where
          appropriate, get independent professional advice. Alpha Intel does not execute trades,
          hold funds or manage assets for you, and the trade journal is only a record you keep for
          yourself.
        </p>
      </LegalSection>

      <LegalSection id="membership" title="5. Membership features">
        <p>
          Some features (such as courses, the trade journal, quests and giveaways) require a
          verified role in the Alpha Intel Discord server or other eligibility criteria we set. We
          may change which features are available, to whom, and on what conditions, and we may add,
          change or discontinue features at any time.
        </p>
      </LegalSection>

      <LegalSection id="acceptable-use" title="6. Acceptable use">
        <p>You agree not to:</p>
        <LegalList>
          <li>break any law or anyone else&apos;s rights while using the Service;</li>
          <li>
            create or use more than one account, share your account, or use bots, scripts, fake or
            borrowed social media accounts, or any other means to earn points, tickets, rewards or
            prizes you are not entitled to;
          </li>
          <li>submit false, misleading or someone else&apos;s proof for quests or giveaway tasks;</li>
          <li>
            post or send content that is unlawful, harassing, hateful, sexually explicit, deceptive,
            or that infringes intellectual property;
          </li>
          <li>promote scams, pump-and-dump schemes, or other market manipulation;</li>
          <li>
            probe, scan, attack, overload or try to get around the security or rate limits of the
            Service, or access data that is not yours;
          </li>
          <li>copy, scrape, resell or redistribute the Service or our paid or member-only content; or</li>
          <li>impersonate Alpha Intel, our team or anyone else.</li>
        </LegalList>
      </LegalSection>

      <LegalSection id="your-content" title="7. Your content">
        <p>
          You keep ownership of the content you submit, such as profile details, trade journal
          entries, quest and giveaway proof and messages (&quot;your content&quot;). You give Alpha
          Intel a worldwide, non-exclusive, royalty-free licence to host, store, copy, process and
          display your content only as needed to operate, secure and improve the Service and to run
          its quests, rewards and giveaways. This licence ends when your content is deleted, except
          for anonymised records we keep as described in our Privacy Policy.
        </p>
        <p>
          You are responsible for your content and confirm that you have the right to submit it. We
          may remove content that breaks these terms.
        </p>
      </LegalSection>

      <LegalSection id="points" title="8. Points and rewards">
        <LegalList>
          <li>
            Points are a promotional loyalty feature. They have <strong>no cash value</strong>, are
            not money, currency, a cryptocurrency or property, and cannot be bought, sold, exchanged
            for cash or transferred to another person or account.
          </li>
          <li>
            We may adjust or remove points that were credited in error or earned in breach of these
            terms, and we may change how points are earned or spent.
          </li>
          <li>
            Points expire and are forfeited when your account is deleted, suspended or terminated,
            and may expire if we discontinue the points program, in which case we will give
            reasonable notice in the app.
          </li>
          <li>
            Rewards are <strong>subject to availability</strong> and stock, and to the eligibility
            conditions shown with each reward. We may substitute a reward of similar value if one
            becomes unavailable. A redemption request can be rejected, in which case the points are
            returned.
          </li>
          <li>You are responsible for any taxes that apply to rewards you receive.</li>
        </LegalList>
      </LegalSection>

      <LegalSection id="giveaways" title="9. Giveaways">
        <LegalList>
          <li>
            Each giveaway is sponsored by Alpha Intel and is governed by its own{" "}
            <strong>official rules</strong>, shown on that giveaway&apos;s page. If those rules
            conflict with these terms, the giveaway&apos;s official rules apply to that giveaway.
          </li>
          <li>No purchase or payment is necessary to enter or win. Void where prohibited.</li>
          <li>
            Winners are chosen at random from eligible entries, by raffle ticket, after the giveaway
            closes. We may verify a winner&apos;s eligibility and identity before delivering a prize
            and may disqualify entries that break the rules or these terms.
          </li>
          <li>
            <strong>
              Apple Inc. and Google LLC are not sponsors of, and are not involved in, any Alpha Intel
              giveaway in any way.
            </strong>{" "}
            Questions about a giveaway must be sent to Alpha Intel, not to Apple or Google.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection id="third-parties" title="10. Third-party platforms">
        <p>
          The Service connects to platforms we do not control, including Discord, Facebook,
          Instagram and Apple, and may link to other websites. Your use of those platforms is
          governed by their own terms and privacy policies, and we are not responsible for them.
          Alpha Intel is not affiliated with or endorsed by those platforms unless we say so.
        </p>
      </LegalSection>

      <LegalSection id="ip" title="11. Our content">
        <p>
          The Service and its content (including articles, courses, research, designs, logos and
          software) belong to Alpha Intel or its licensors. We give you a personal, non-exclusive,
          non-transferable, revocable licence to use the Service for your own non-commercial
          purposes in line with these terms. All other rights are reserved.
        </p>
      </LegalSection>

      <LegalSection id="termination" title="12. Suspension and termination">
        <p>
          You can stop using the Service and delete your account at any time. We may suspend or
          terminate your access, remove content or withhold points, rewards or prizes if you break
          these terms, if we need to for legal or security reasons, or if we discontinue the
          Service. Where reasonable we will tell you why. Sections that by their nature should
          survive termination (such as disclaimers, limitation of liability and governing law)
          continue to apply.
        </p>
      </LegalSection>

      <LegalSection id="disclaimers" title="13. Disclaimers">
        <p>
          The Service is provided &quot;as is&quot; and &quot;as available&quot;. To the extent the
          law allows, we make no warranties of any kind, express or implied, including that the
          Service or its content will be accurate, complete, uninterrupted, error-free or fit for a
          particular purpose. Nothing in these terms limits rights you have under consumer
          protection laws that cannot be excluded.
        </p>
      </LegalSection>

      <LegalSection id="liability" title="14. Limitation of liability">
        <p>
          To the extent the law allows, Alpha Intel and its team will not be liable for any
          indirect, incidental, special, consequential or punitive damages, or for any trading or
          investment losses, lost profits, lost data or loss of goodwill, arising from or related to
          the Service or these terms. Our total liability for all claims relating to the Service is
          limited to the greater of the amount you paid us in the 12 months before the claim (if
          any) and one hundred US dollars (USD 100). These limits do not apply to liability that
          cannot be limited by law, such as for fraud or for death or personal injury caused by
          negligence.
        </p>
      </LegalSection>

      <LegalSection id="indemnity" title="15. Indemnity">
        <p>
          To the extent the law allows, you agree to compensate Alpha Intel for claims, losses and
          reasonable costs arising from your breach of these terms or your misuse of the Service.
        </p>
      </LegalSection>

      <LegalSection id="law" title="16. Governing law and disputes">
        <p>
          These terms are governed by the laws of the Republic of the Philippines. Before starting
          any formal proceedings, please contact us so we can try to resolve the issue informally.
          Disputes that cannot be resolved informally will be decided by the competent courts of the
          Philippines, unless the mandatory consumer protection laws of the country where you live
          give you the right to bring proceedings there.
        </p>
      </LegalSection>

      <LegalSection id="app-stores" title="17. App store terms">
        <p>
          If you downloaded our app from the Apple App Store or Google Play, these terms are between
          you and Alpha Intel only, not Apple or Google. Alpha Intel, not Apple or Google, is
          responsible for the app and its content, maintenance, support, and any product or legal
          claims relating to it. Apple and Google have no obligation to provide support or
          warranties for the app. You must also follow the app store&apos;s own terms of use. For
          apps obtained from the Apple App Store, Apple and its subsidiaries are third-party
          beneficiaries of these terms and may enforce them against you.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="18. Changes to these terms">
        <p>
          We may update these terms. We will post the new version here and update the &quot;Last
          updated&quot; date, and for material changes we will give notice in the app or by email
          before they take effect. If you keep using the Service after a change takes effect, the
          updated terms apply to you.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="19. Contact">
        <p>
          Questions about these terms? Email{" "}
          <LegalLink href="mailto:team@alphaintelmedia.com">team@alphaintelmedia.com</LegalLink> or
          use our <LegalLink href="/contact-us">contact form</LegalLink>.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
