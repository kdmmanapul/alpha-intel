// DRAFT PENDING LEGAL REVIEW. This privacy policy was drafted from what the
// code base actually collects and does (as of 2026-11-11). It has not been
// reviewed by a lawyer. Before relying on it, have counsel confirm in
// particular: the legal bases, the retention periods, the Philippine Data
// Privacy Act / GDPR wording, the international transfer wording, and that the
// list of processors matches the contracts actually in place.
import type { Metadata } from "next";
import LegalDocument, {
  LegalLink,
  LegalList,
  LegalSection,
  LegalSubheading,
  type LegalTocItem,
} from "@/app/components/legal/LegalDocument";

export const metadata: Metadata = {
  title: "Privacy Policy | Alpha Intel",
  description:
    "How Alpha Intel collects, uses, shares and protects your personal data, how long we keep it, and how to exercise your rights or delete your account.",
  alternates: { canonical: "/privacy-policy" },
};

const LAST_UPDATED = "2026-11-11";

const toc: LegalTocItem[] = [
  { id: "who-we-are", title: "Who we are" },
  { id: "data-we-collect", title: "Data we collect" },
  { id: "how-we-use", title: "How and why we use it" },
  { id: "sharing", title: "Who we share it with" },
  { id: "retention", title: "How long we keep it" },
  { id: "deletion", title: "Deleting your account" },
  { id: "rights", title: "Your rights" },
  { id: "children", title: "Children" },
  { id: "transfers", title: "International transfers" },
  { id: "security", title: "Security" },
  { id: "device-storage", title: "Cookies and device storage" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact us" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      lastUpdated={LAST_UPDATED}
      toc={toc}
      intro={
        <>
          <p>
            This policy explains what personal data Alpha Intel collects when you use our website
            and mobile apps (together, the &quot;Service&quot;), why we collect it, who we share it
            with, how long we keep it and the choices you have.
          </p>
          <p>
            In short: we collect what we need to run your account, the member features (trade
            journal, quests, points, rewards and giveaways) and to keep the Service secure. We do
            not sell your personal data, we do not use advertising trackers, and you can delete your
            account at any time from your profile.
          </p>
        </>
      }
    >
      <LegalSection id="who-we-are" title="1. Who we are">
        <p>
          The Service is operated by Alpha Intel (&quot;Alpha Intel&quot;, &quot;we&quot;,
          &quot;us&quot;). Alpha Intel is the controller of the personal data described in this
          policy. You can reach us at{" "}
          <LegalLink href="mailto:team@alphaintelmedia.com">team@alphaintelmedia.com</LegalLink>.
        </p>
      </LegalSection>

      <LegalSection id="data-we-collect" title="2. Data we collect">
        <LegalSubheading>Account and sign-in data</LegalSubheading>
        <LegalList>
          <li>
            <strong>Email and password.</strong> If you register with email, we store your email
            address and your password. Passwords are stored only as a salted hash by our
            authentication provider; we never see or store your password in readable form.
          </li>
          <li>
            <strong>Session data.</strong> When you sign in, we store session tokens in cookies (and,
            in the mobile app, in the app&apos;s storage on your device) so you stay signed in.
          </li>
          <li>
            <strong>Discord sign-in.</strong> If you sign in with or connect Discord, we receive your
            Discord user ID, username or display name, avatar image link and the email address on
            your Discord account.
          </li>
          <li>
            <strong>Sign in with Apple.</strong> If you sign in with Apple, we receive a unique Apple
            user identifier and the email address you choose to share (which may be an Apple
            private relay address), and your name if you choose to share it.
          </li>
        </LegalList>

        <LegalSubheading>Profile data you give us</LegalSubheading>
        <p>
          When you register or complete your profile we ask for your Discord name and Discord user
          ID, Telegram handle, links to your X, Facebook and (optionally) Instagram profiles, an
          optional contact number, your country, and where you heard about Alpha Intel. You can
          view and change these details on your profile page.
        </p>

        <LegalSubheading>Discord membership</LegalSubheading>
        <p>
          Member features are unlocked by holding a verified role in the Alpha Intel Discord
          server. Using your Discord user ID, our Discord bot looks up which roles you hold in our
          server and we store those role IDs with your account. We do not read your Discord
          messages.
        </p>

        <LegalSubheading>Linked Facebook and Instagram accounts</LegalSubheading>
        <p>
          If you choose to link a Facebook or Instagram account (to have engagement quests and
          bonus giveaway tickets credited automatically), you prove ownership by commenting a
          short, single-use code on one of our posts. Meta then notifies us about comments and
          mentions on our own Facebook Page and Instagram account. From these notifications we
          store the platform-specific account ID (and, for Instagram, your username) of the
          account you linked. We read the text of comments on our posts only to find a link code
          or to confirm that a quest or bonus action was completed; we do not store the comment
          text. We only see activity on Alpha Intel&apos;s own posts, not the rest of your account.
        </p>

        <LegalSubheading>Trade journal</LegalSubheading>
        <p>
          If you use the trade journal, we store the trades and open positions you enter (for
          example the token, long or short, entry and exit prices, leverage, margin, profit and
          loss, time of trade and your reason for entry) and your journal settings. This data is
          private to your account unless you choose to share a trade card image yourself.
        </p>

        <LegalSubheading>Quests, points and rewards</LegalSubheading>
        <p>
          We store the quests you submit, any proof you provide (such as text or a link), the
          review outcome, the points you earn or spend, your activity streak and your reward
          redemption requests, including any note you add. Points are recorded in a ledger so that
          balances can be audited.
        </p>

        <LegalSubheading>Giveaways</LegalSubheading>
        <p>
          When you enter a giveaway we save a snapshot of your display name, Discord name and
          Discord user ID, email address, contact number and country as they are at the time of
          entry, together with your task proof and your raffle tickets. We use these to check
          eligibility and to contact and deliver prizes to winners. Winners are shown publicly only
          with a masked name (for example &quot;Jo****&quot;).
        </p>

        <LegalSubheading>Messages you send us</LegalSubheading>
        <p>
          If you use the contact form we store your name, email address, the subject and your
          message so we can reply.
        </p>

        <LegalSubheading>Technical and security data</LegalSubheading>
        <LegalList>
          <li>
            <strong>IP address.</strong> We use your IP address to rate-limit requests (for example
            on the contact form) to prevent abuse. Our hosting provider also keeps standard server
            logs, which include IP addresses, browser or device type and the pages requested.
          </li>
          <li>
            <strong>Error reports.</strong> When the Service crashes or an error occurs, we send a
            technical error report to our error-monitoring provider. Error reports are configured
            not to include personal data such as your name, email address or the content you enter.
          </li>
        </LegalList>
        <p>
          We do not use third-party advertising, analytics or tracking tools, and we do not build
          advertising profiles.
        </p>
      </LegalSection>

      <LegalSection id="how-we-use" title="3. How and why we use your data">
        <LegalList>
          <li>
            <strong>To provide the Service you signed up for</strong> (performance of our contract
            with you): creating and securing your account, verifying your Discord membership,
            running the trade journal, quests, points, rewards and giveaways, crediting linked
            social engagement, and delivering rewards and prizes.
          </li>
          <li>
            <strong>To keep the Service safe and fair</strong> (our legitimate interests): rate
            limiting, preventing fraud and multiple-account abuse (including making sure one social
            account cannot be used by several members), auditing points and giveaway draws, fixing
            errors and protecting our users.
          </li>
          <li>
            <strong>To communicate with you</strong> (contract and legitimate interests): replying
            to your messages, sending account emails such as sign-up confirmation and password
            reset, and contacting giveaway winners. Updates on quests and rewards are shown in the
            app; we do not send marketing emails.
          </li>
          <li>
            <strong>Optional features</strong> (your consent): linking a Facebook or Instagram
            account and the optional profile fields. You can withdraw consent at any time by
            unlinking the account or clearing the field.
          </li>
          <li>
            <strong>To meet legal obligations</strong> (legal obligation): for example responding
            to lawful requests from authorities and keeping records the law requires.
          </li>
        </LegalList>
        <p>We do not use your data for automated decisions that have legal or similarly significant effects on you.</p>
      </LegalSection>

      <LegalSection id="sharing" title="4. Who we share your data with">
        <p>We do not sell or rent your personal data. We share it only with:</p>
        <LegalList>
          <li>
            <strong>Service providers that process data for us:</strong> Supabase (database,
            authentication and file storage), Render (website and server hosting) and Sentry (error
            monitoring). They may only use your data to provide their services to us.
          </li>
          <li>
            <strong>Platforms you choose to connect:</strong> Discord (sign-in and membership role
            checks), Meta (Facebook and Instagram, for linked accounts and engagement on our posts)
            and Apple (Sign in with Apple). Their own privacy policies govern how they handle your
            data.
          </li>
          <li>
            <strong>Alpha Intel administrators</strong>, who can see member details needed to review
            quest and giveaway submissions, process rewards and contact winners.
          </li>
          <li>
            <strong>The public</strong>, only where the feature requires it: for example giveaway
            winners are listed with a masked name, and the quest leaderboard shows the Discord name
            and Discord avatar of top members together with their points.
          </li>
          <li>
            <strong>Authorities or other parties</strong> when required by law, to protect the rights
            and safety of our users or of Alpha Intel, or as part of a merger or sale of our business
            (in which case this policy will continue to apply to your data).
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection id="retention" title="5. How long we keep your data">
        <LegalList>
          <li>
            <strong>Account, profile, journal, quest, points, reward and giveaway data:</strong> for
            as long as your account exists. When you delete your account it is removed from our live
            database immediately (see below).
          </li>
          <li>
            <strong>Backups:</strong> deleted data may remain in our database provider&apos;s
            encrypted backups for a limited period until those backups are overwritten in the normal
            backup cycle.
          </li>
          <li>
            <strong>Contact messages:</strong> for as long as needed to deal with your request and
            keep a record of it. Ask us if you would like a message deleted.
          </li>
          <li>
            <strong>Rate-limit counters:</strong> counters keyed to your account are deleted with
            your account; counters keyed to an IP address hold only a request count and are
            overwritten by later requests.
          </li>
          <li>
            <strong>Server logs and error reports:</strong> for the limited periods set by our
            hosting and error-monitoring providers.
          </li>
          <li>
            <strong>Records we keep after account deletion</strong> are listed in the next section.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection id="deletion" title="6. Deleting your account">
        <p>
          You can delete your account at any time in the app or on the website under{" "}
          <strong>Profile &rarr; Danger Zone &rarr; Delete account</strong>. If you cannot sign in,
          email us from the address on your account. Full details are on our{" "}
          <LegalLink href="/account-deletion">account deletion page</LegalLink>.
        </p>
        <p>
          Deleting your account removes your login, profile, trade journal, quest submissions,
          points balance, streaks, reward redemptions, giveaway entries (including the personal
          details saved with them), raffle tickets and linked social accounts. Any points, pending
          rewards and unclaimed prizes are forfeited.
        </p>
        <p>
          To keep points auditable, draws provably fair and to prevent fraud, we keep the following
          records without any link to your identity:
        </p>
        <LegalList>
          <li>
            entries in the points ledger (amounts, dates and reasons), which are kept with only a
            one-way hash of your former account ID;
          </li>
          <li>
            giveaway draw records and winner records (prize, masked name and prize status), if you
            had won a prize;
          </li>
          <li>
            the platform account ID of any Facebook or Instagram account you linked, so that the
            same social account cannot be used to claim quest or giveaway credit again under a new
            account. If you rejoin and want to link the same account, contact us;
          </li>
          <li>
            security audit records of any account-recovery action taken on your account, which may
            include the email addresses involved, kept for security and fraud-prevention purposes.
          </li>
        </LegalList>
        <p>
          Deleting your Alpha Intel account does not delete your accounts or posts on Discord,
          Facebook, Instagram or Apple; manage those with each platform.
        </p>
      </LegalSection>

      <LegalSection id="rights" title="7. Your rights">
        <p>Depending on where you live, you may have the right to:</p>
        <LegalList>
          <li>access the personal data we hold about you and receive a copy of it;</li>
          <li>correct inaccurate data (most of it you can edit yourself on your profile page);</li>
          <li>delete your data, including by deleting your account;</li>
          <li>receive your data in a portable format;</li>
          <li>object to or ask us to restrict certain processing;</li>
          <li>withdraw consent where we rely on it, without affecting earlier processing; and</li>
          <li>
            complain to a data protection authority. In the Philippines this is the National Privacy
            Commission; in the EU, UK and elsewhere you can contact your local authority.
          </li>
        </LegalList>
        <p>
          To exercise these rights, email{" "}
          <LegalLink href="mailto:team@alphaintelmedia.com">team@alphaintelmedia.com</LegalLink>{" "}
          from the email address on your account. We may need to verify your identity, and we aim
          to respond within 30 days.
        </p>
      </LegalSection>

      <LegalSection id="children" title="8. Children">
        <p>
          The Service covers cryptocurrency trading and is intended only for adults aged 18 or
          over. We do not knowingly collect personal data from anyone under 18. If you believe a
          minor has created an account, contact us and we will delete it.
        </p>
      </LegalSection>

      <LegalSection id="transfers" title="9. International transfers">
        <p>
          Our service providers and the platforms you connect may store and process data in
          countries other than your own, including the United States. Where the law requires it, we
          rely on appropriate safeguards for these transfers, such as the providers&apos; standard
          contractual clauses and data processing terms.
        </p>
      </LegalSection>

      <LegalSection id="security" title="10. Security">
        <p>
          We protect your data with encryption in transit (HTTPS), hashed passwords, row-level
          database access rules so members can only reach their own records, server-side-only access
          for privileged operations, rate limiting and restricted administrator access. No method of
          transmission or storage is completely secure, so we cannot guarantee absolute security. If
          a breach affects your personal data, we will notify you and the authorities where the law
          requires it.
        </p>
      </LegalSection>

      <LegalSection id="device-storage" title="11. Cookies and device storage">
        <p>
          We use strictly necessary cookies to keep you signed in. We also store small preferences
          on your device (for example your timezone or a dismissed announcement) and our app caches
          a few static files (icons and an offline page) so it can show a helpful screen when you are
          offline. Pages with your personal data are not stored in that offline cache. We do not use
          advertising or analytics cookies.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="12. Changes to this policy">
        <p>
          We may update this policy as the Service changes. We will post the new version here and
          update the &quot;Last updated&quot; date. If a change materially affects how we use your
          data, we will tell you in the app or by email before it takes effect.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="13. Contact us">
        <p>
          For any privacy question or request, email{" "}
          <LegalLink href="mailto:team@alphaintelmedia.com">team@alphaintelmedia.com</LegalLink> or
          use our <LegalLink href="/contact-us">contact form</LegalLink>.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
