# App Store and Google Play submission guide

What still has to happen outside the codebase to ship Alpha Intel (`com.kodastra.alphaintel`) to the App Store and Google Play. Code-side requirements (account deletion, legal pages, Sign in with Apple, privacy manifest, offline screen, native share) are already in the repo.

## 1. Before any build: production backend

1. **Apply the account-deletion migration** (`20261112090000_account_deletion.sql`). It changes "who did it" references to `ON DELETE SET NULL` so a member can be deleted. Nothing is deleted by the migration itself.
   ```
   npx supabase db push --remote --dry-run   # should list only 20261112090000
   npx supabase db push --remote
   ```
2. **Deploy this branch** to Render. Native apps load the live site, so store builds only behave correctly once the web app is deployed.
3. **Environment variables on Render** (see `env.example`):
   - `APPLE_TEAM_ID`: your 10-character Team ID. Serves `/.well-known/apple-app-site-association`.
   - `ANDROID_APP_LINK_SHA256_CERT_FINGERPRINTS`: from Play Console → App integrity → App signing (the *app signing* key, not the upload key). Serves `/.well-known/assetlinks.json`.
   - `META_*`: real values, or leave empty (the webhook then refuses all requests).
   - `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_DSN`, optionally `SENTRY_AUTH_TOKEN`/`SENTRY_ORG`/`SENTRY_PROJECT` for readable stack traces.
   - `NEXT_PUBLIC_ENABLE_APPLE_SIGNIN=true` **only after** step 2.2 below, then redeploy (it is baked in at build time).
4. Check: `npm run test:daily-quest:security` and `npm run test:native:links`.

## 2. Apple

### 2.1 Account and signing
- Apple Developer Program membership (organization account recommended, so the seller name is the company).
- In Xcode (`npm run ios:open:production` on a Mac): select the App target → Signing & Capabilities → set your Team. Enable **Associated Domains** (already in `App.entitlements`) and **Sign in with Apple**.
- After `npm run cap:sync` on Windows, `scripts/fix-spm-paths.mjs` runs automatically to fix Swift package paths. If you sync on a Mac, nothing extra is needed.
- **iPad:** the project targets iPhone *and* iPad (`TARGETED_DEVICE_FAMILY = 1,2`). Apple often reviews on iPad, and iPad screenshots become mandatory. If the iPad layout isn't polished, set the device family to iPhone only for launch.

### 2.2 Sign in with Apple (required by guideline 4.8 because Discord login is offered)
1. On the App ID `com.kodastra.alphaintel`, enable **Sign in with Apple**.
2. Create a **Services ID** (e.g. `com.kodastra.alphaintel.web`), enable Sign in with Apple, set the primary App ID to the one above, and configure:
   - Domain: `fmmlmursaoczvscaaejh.supabase.co`
   - Return URL: `https://fmmlmursaoczvscaaejh.supabase.co/auth/v1/callback`
3. Create a **Key** with Sign in with Apple enabled. Download the `.p8` and note the Key ID and Team ID.
4. Generate the client-secret JWT (Supabase's Apple provider docs have a generator). **It expires after at most 6 months; set a calendar reminder to rotate it.**
5. Supabase dashboard → Authentication → Providers → Apple: enable it, set Client IDs to the Services ID (add the bundle ID too if native Apple sign-in is added later), and paste the secret.
6. Recommended: Apple Developer → Sign in with Apple for Email Communication → register `alphaintelmedia.com` and your sending address (with SPF/DKIM). Otherwise confirmation and reset emails to `@privaterelay.appleid.com` users are dropped.
7. Set `NEXT_PUBLIC_ENABLE_APPLE_SIGNIN=true` on Render and redeploy.

### 2.3 App Store Connect
- **App record:** bundle ID `com.kodastra.alphaintel`, version `1.0.1` (matches `MARKETING_VERSION`).
- **URLs:** Privacy Policy `https://alpha-intel-1.onrender.com/privacy-policy`, Support `https://alpha-intel-1.onrender.com/contact-us`.
- **Age rating:** answer honestly. Crypto trading content plus giveaways and contests; expect **17+** (the Terms already require 18+).
- **Export compliance:** handled; `ITSAppUsesNonExemptEncryption = false` is in `Info.plist`.
- **App Privacy labels** (must match `ios/App/App/PrivacyInfo.xcprivacy` and `/privacy-policy`). No tracking.

  | Data type | Linked to user | Purpose |
  |---|---|---|
  | Email address | Yes | App Functionality |
  | Name | Yes | App Functionality |
  | Phone number | Yes | App Functionality (optional profile and giveaway contact) |
  | User ID | Yes | App Functionality |
  | Other user content (trade journal, quest proofs, giveaway entries) | Yes | App Functionality |
  | Customer support (contact form) | Yes | App Functionality |
  | Crash data, performance data (Sentry) | No | App Functionality, Analytics |

- **Review notes and demo account:** create a dedicated reviewer account that already has the Discord **Verified** role (so courses, the journal, quests and giveaways are unlocked), and paste into the review notes:
  > Alpha Intel is a free community app. Premium sections unlock through membership in our Discord community (role verification), not through any purchase; there are no paid features in the app. Points from daily quests can only be redeemed for free community rewards and have no cash value. Giveaways are free to enter, sponsored by Alpha Intel, and Apple is not a sponsor (see the official rules on each giveaway). Accounts can be deleted in Profile → Delete account.
- **Screenshots:** 6.9" iPhone (required), plus 13" iPad if iPad stays enabled.

## 3. Google Play

1. **Upload key:** follow `android/keystore.properties.example` (`keytool -genkeypair …`), create `android/keystore.properties` (git-ignored), then `cd android && ./gradlew bundleRelease`. Back up the keystore and passwords; losing them blocks updates.
2. **Play App Signing:** enrol when you create the app. Copy the **app signing** SHA-256 fingerprint into `ANDROID_APP_LINK_SHA256_CERT_FINGERPRINTS` on Render (step 1.3).
3. **App content:**
   - Privacy policy: `https://alpha-intel-1.onrender.com/privacy-policy`
   - **Account deletion URL:** `https://alpha-intel-1.onrender.com/account-deletion`
   - **Data safety:** same data as the Apple table above; data is encrypted in transit; users can request deletion.
   - Target audience: 18+. Content rating questionnaire: answer for crypto/finance content and contests.
4. **Testing requirement:** new *personal* developer accounts must run a closed test with at least 12 testers for 14 days before production access. Organization accounts are exempt.
5. Version: `versionCode 2` / `versionName "1.0.1"` in `android/app/build.gradle`. Increase `versionCode` on every upload.

## 4. Device smoke test (TestFlight and Play internal testing)

- [ ] Email sign-up confirmation and password reset (links open the app or finish in the browser)
- [ ] Discord login and role sync; Sign in with Apple (iOS)
- [ ] Daily quest submit, redeem a reward, cancel a pending redemption (haptics fire)
- [ ] Giveaway page shows official rules and the Apple/Google disclaimer; entry works
- [ ] PNL card and CSV export open the share sheet; cancelling shows no error
- [ ] Airplane mode: cold start shows the offline screen; Retry recovers after reconnecting
- [ ] Profile → Delete account works for a test member (and is refused for admins)
- [ ] Safe areas: nothing hidden under the notch or home indicator

## 5. Known follow-ups

- **Legal review:** `/privacy-policy` and `/terms-of-use` are drafts. Governing law (Philippines) is inferred from the Manila business day used by quests; confirm the operating entity, liability cap, and retention periods with counsel.
- **Sign in with Apple token revocation:** Apple expects apps to revoke a user's Apple tokens when they delete their account. Supabase does not expose the Apple refresh token, so this is not yet implemented. The account itself is fully deleted.
- **Meet the Team** redirects to About until real team profiles are provided.
- Already-published giveaways need official rules of at least 50 characters before they can be edited or republished.
