// DRAFT PENDING LEGAL REVIEW. Public account deletion page (the URL submitted
// to Google Play's "Delete account URL" field). It describes the behaviour
// implemented by DELETE /api/account and
// supabase/migrations/20261112090000_account_deletion.sql; keep them in sync.
import type { Metadata } from "next";
import LegalDocument, {
  LegalLink,
  LegalList,
  LegalSection,
} from "@/app/components/legal/LegalDocument";
import AccountDeletionActions from "./AccountDeletionActions";

export const metadata: Metadata = {
  title: "Delete Your Account | Alpha Intel",
  description:
    "How to delete your Alpha Intel account and personal data, in the app or by email, and what is deleted or kept.",
  alternates: { canonical: "/account-deletion" },
};

const LAST_UPDATED = "2026-11-11";
const DELETION_EMAIL_HREF =
  "mailto:team@alphaintelmedia.com?subject=Account%20deletion%20request";

export default function AccountDeletionPage() {
  return (
    <LegalDocument
      eyebrow="Your data"
      title="Delete your Alpha Intel account"
      lastUpdated={LAST_UPDATED}
      intro={
        <p>
          You can permanently delete your Alpha Intel account and the personal data linked to it at
          any time, from the app or the website. Deletion is immediate and cannot be undone.
        </p>
      }
    >
      <AccountDeletionActions />

      <LegalSection id="in-app" title="Delete your account in the app">
        <ol className="list-decimal space-y-2 pl-5 marker:text-[#A2FE00]">
          <li>Sign in to the Alpha Intel app or website.</li>
          <li>
            Open your <strong>Profile</strong>.
          </li>
          <li>
            Scroll to <strong>Danger Zone</strong> and tap <strong>Delete my account</strong>.
          </li>
          <li>
            Type <strong>DELETE</strong> to confirm, then tap <strong>Delete account</strong>.
          </li>
        </ol>
        <p>
          Your account is deleted straight away and you are signed out. Administrator accounts must
          have their admin role removed by a super admin before they can be deleted.
        </p>
      </LegalSection>

      <LegalSection id="by-email" title="Can't sign in? Ask us by email">
        <p>
          Email{" "}
          <LegalLink href={DELETION_EMAIL_HREF}>team@alphaintelmedia.com</LegalLink> with the subject
          &quot;Account deletion request&quot;, from the email address registered on your account,
          or tell us the Discord username linked to it. We may ask you to confirm that the account is
          yours. We will delete the account and confirm by email within 30 days, usually much
          sooner.
        </p>
      </LegalSection>

      <LegalSection id="deleted" title="What is deleted">
        <LegalList>
          <li>Your login (email, password, Discord and Apple sign-in links) and active sessions</li>
          <li>
            Your profile details: Discord name and user ID, Telegram handle, social profile links,
            contact number, country, and your Discord server roles
          </li>
          <li>Your trade journal, open trades and journal settings</li>
          <li>Your quest submissions and proof, points balance, streaks and streak bonuses</li>
          <li>Your reward redemption requests and notes</li>
          <li>
            Your giveaway entries, including the name, email, phone number and country saved with
            them, your task proof and your raffle tickets
          </li>
          <li>Your linked Facebook and Instagram accounts and any unused link codes</li>
        </LegalList>
        <p>
          Points you hold, pending reward redemptions and giveaway prizes you have won but not yet
          received are forfeited and cannot be restored.
        </p>
      </LegalSection>

      <LegalSection id="kept" title="What is kept, and why">
        <p>
          A few records are kept after deletion, with no link to your name, email or account, so
          that points stay auditable, giveaway draws stay provably fair and rewards cannot be claimed
          twice:
        </p>
        <LegalList>
          <li>
            <strong>Points ledger entries</strong> (amount, date and reason), kept with only a
            one-way hash of your former account ID, for as long as the points program runs.
          </li>
          <li>
            <strong>Giveaway draw and winner records</strong> (prize, masked name such as
            &quot;Jo****&quot; and prize status), if you had won, for as long as the giveaway is
            published or archived.
          </li>
          <li>
            <strong>The platform ID of a Facebook or Instagram account you linked</strong>, so the
            same social account cannot claim quest or giveaway credit again under a new account. If
            you rejoin and want to link the same account, contact us and we can release it.
          </li>
          <li>
            <strong>Security audit records</strong> of any account-recovery action taken on your
            account (which may include the email addresses involved), kept for security and fraud
            prevention.
          </li>
          <li>
            <strong>Backups:</strong> deleted data may remain in our database provider&apos;s
            encrypted backups for a limited period until they are overwritten in the normal backup
            cycle.
          </li>
          <li>
            <strong>Contact form messages</strong> are not linked to your account. Email us if you
            would like them deleted too.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection id="other-platforms" title="Other platforms">
        <p>
          Deleting your Alpha Intel account does not remove you from our Discord server, and does not
          delete your Discord, Facebook, Instagram or Apple accounts or anything you posted on them.
          If you used Sign in with Apple, you can also stop using it for Alpha Intel in your Apple
          Account settings under Sign in with Apple.
        </p>
        <p>
          Read more in our <LegalLink href="/privacy-policy">Privacy Policy</LegalLink>.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
