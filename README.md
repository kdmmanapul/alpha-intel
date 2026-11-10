This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Database Setup (Supabase)

This project uses Supabase for the database and authentication.

### Environment Variables

Create a `.env.local` file with your credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

DISCORD_GUILD_ID=your_discord_server_id
```

- `SUPABASE_SERVICE_ROLE_KEY`: Found in Supabase Dashboard > Settings > API Keys > `service_role`. Required for Discord role sync.
- `DISCORD_GUILD_ID`: Your Discord server ID. Required for Discord authentication and role sync.

## PWA and Native App Builds

The app includes PWA metadata, a service worker, install icons, and Capacitor
projects for Android and iOS.

For native shells, set the deployed app URL before syncing so Capacitor loads
the live Next.js app:

```bash
CAPACITOR_SERVER_URL=https://your-production-domain.com
```

The Capacitor config loads `.env` and `.env.local`. Production URLs must use
HTTPS. If no URL is configured, the native project shows the static setup
placeholder instead of the application.

Useful commands:

```bash
npm run cap:sync
npm run android:open
npm run ios:open
```

For staging and production, copy `native.env.example` to
`.env.native.staging` and `.env.native.production`, then use the profile-aware
commands:

```bash
npm run cap:sync:staging
npm run cap:sync:production
npm run android:build:debug:staging
npm run android:build:debug:production
npm run ios:open:staging
npm run ios:open:production
```

The app ID remains `com.kodastra.alphaintel`, so installing one profile
replaces the other. Each deployed environment must set
`NEXT_PUBLIC_NATIVE_CALLBACK_ORIGIN`, `NEXT_PUBLIC_NATIVE_URL_SCHEME`,
`ANDROID_APP_LINK_SHA256_CERT_FINGERPRINTS`, and `APPLE_TEAM_ID`.

Add both native callbacks to the Supabase Auth redirect allowlist for every
environment:

```text
https://your-domain.example/auth/native-callback
alphaintel://auth/callback
```

After deployment, verify these endpoints return JSON over HTTPS without a
redirect:

```text
/.well-known/assetlinks.json
/.well-known/apple-app-site-association
```

During local development, append `?native-preview=android` or
`?native-preview=ios` to inspect the app shell. The preview switch is disabled
in production builds.

To build an Android debug APK on Windows:

```powershell
npm run android:build:debug
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.
Capacitor 8 requires JDK 21; confirm `java -version` and `JAVA_HOME` both point
to JDK 21 before running Gradle. For a signed release, use Android Studio's
`Build > Generate Signed Bundle / APK` workflow and keep the keystore private.

iOS builds require macOS and Xcode:

```bash
npm run cap:sync
npm run ios:open
```

In Xcode, select the `App` target and signing team, then use
`Product > Archive`. Export an `.ipa` from Organizer for Ad Hoc distribution,
or upload the archive to App Store Connect for TestFlight/App Store release.

## Production Email Verification

Email/password accounts require confirmation. Do not use Supabase's default
mailer in production; it is rate-limited and delivery is best-effort.

1. In Resend, add and verify `alphaintelmedia.com`. Publish every SPF and DKIM
   record Resend supplies, then wait until the domain shows as verified.
2. In Supabase Dashboard > Authentication > SMTP Settings, enable custom SMTP
   with these values:

```text
Host: smtp.resend.com
Port: 587
Username: resend
Password: <Resend API key>
Sender email: no-reply@alphaintelmedia.com
Sender name: Alpha Intel
```

3. In Authentication > URL Configuration, set the Site URL and redirect list:

```text
Site URL: https://alpha-intel-1.onrender.com
https://alpha-intel-1.onrender.com/auth/callback
https://alpha-intel-1.onrender.com/auth/confirm
https://alpha-intel-1.onrender.com/auth/native-callback
alphaintel://auth/callback
```

4. In Authentication > Providers > Email, keep email confirmation enabled.
   In Email Templates > Confirm signup, replace the confirmation link target
   with this token-hash URL. The application supplies a redirect containing
   query parameters, so append using `&` exactly as shown:

```html
<a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email">Confirm email</a>
```

   In Email Templates > Reset password, use:

```html
<a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=recovery">Reset password</a>
```

   Token-hash links work when Gmail opens the email in another browser and when
   Android or iOS returns the link to the installed Alpha Intel app.
5. In Authentication > Rate Limits, begin with 30 email messages per hour.
   Review Supabase Auth logs and Resend delivery, bounce, and suppression logs
   before increasing it.

The Resend API key belongs only in Supabase SMTP settings (or a local untracked
Supabase environment when running the stack locally). Never expose it through a
`NEXT_PUBLIC_` variable or commit it to this repository.

Until `alphaintelmedia.com` serves the same current application deployment, all
web, email, OAuth, Capacitor, and App Link callbacks must use
`https://alpha-intel-1.onrender.com`. `npm run build` validates the configured
origins and fails when they are mixed.

## Unconfirmed Account Recovery

Super admins can recover an unconfirmed account from `/admin/account-recovery`
without replacing its user ID. Deploy
`20260613120000_create_account_recovery_audit.sql` first. The recovery action
requires a documented ownership check and reason, updates and confirms the new
email through the server-only Supabase Admin API, and sends a password-reset
link to that address. Confirmed accounts are intentionally excluded and require
a separate identity-review process.

## Giveaway Setup

The giveaway feature requires the service-role environment variable and the
latest Supabase migration:

```bash
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
npx supabase db push
```

Keep the service-role key on the Next.js server or hosting provider. Never
expose it in browser code or prefix it with `NEXT_PUBLIC_`.

### Running Migrations

To apply database migrations (creates tables, RLS policies, etc.):

```bash
npx supabase db push
```

Migrations in `supabase/migrations/` are the **only** way schema reaches a
database (see `docs/adr/0001-migrations-are-schema-authority.md`).
`supabase/schema-sync.sql` is a legacy partial snapshot — never run or extend
it expecting a current schema.

### Seeding the Database

To populate the database with sample articles:

1. Go to Supabase Dashboard > SQL Editor
2. Copy the contents of `supabase/seed.sql`
3. Paste and run in the SQL Editor

To clear existing articles before seeding, uncomment the `TRUNCATE articles;` line at the top of the seed file, or run:

```sql
TRUNCATE articles;
```

## User Roles & Permissions

The app uses a role-based access system with the following roles:

| Role          | Permissions                                      |
| ------------- | ------------------------------------------------ |
| `user`        | Default account; feature access follows Discord  |
| `admin`       | Content, giveaway, quest, and member management   |
| `super_admin` | Full administration, including role management    |

### Method 1: Discord Role Sync (Recommended)

**Discord is the source of truth for roles.** When users log in via Discord, their roles are automatically synced based on their Discord server roles.

#### How It Works

1. User logs in with Discord OAuth
2. App fetches user's Discord roles from your server
3. Discord roles are mapped to app roles and saved to database
4. Role updates on every login (add/remove Discord role = add/remove app access)

#### Configuring Discord Role Mappings

Edit the role mapping in `app/auth/callback/route.ts`:

```typescript
const DISCORD_ROLE_MAPPING: Record<string, UserRole> = {
  YOUR_DISCORD_ADMIN_ROLE_ID: UserRole.ADMIN,
  YOUR_DISCORD_MEXC_VERIFIED_ROLE_ID: UserRole.MEXC_VERIFIED,
};
```

To find Discord role IDs:

1. Enable Developer Mode in Discord (Settings > Advanced > Developer Mode)
2. Go to Server Settings > Roles
3. Right-click a role > Copy Role ID

#### Managing Access via Discord

- **Grant admin access:** Assign the admin Discord role to the user in your Discord server
- **Revoke admin access:** Remove the Discord role from the user
- **Changes take effect:** On the user's next login

### Method 2: Manual SQL (For Non-Discord Users)

For users who don't use Discord authentication, set roles directly in the database.

#### Add Admin by Email

```sql
-- Find user ID by email
SELECT id, email FROM auth.users WHERE email = 'user@example.com';

-- Set user as admin (replace USER_ID with actual UUID)
INSERT INTO user_roles (user_id, role, updated_at)
VALUES ('USER_ID', 'admin', NOW())
ON CONFLICT (user_id)
DO UPDATE SET role = 'admin', updated_at = NOW();
```

#### View All User Roles

```sql
SELECT
  ur.user_id,
  au.email,
  ur.role,
  ur.discord_roles,
  ur.updated_at
FROM user_roles ur
JOIN auth.users au ON ur.user_id = au.id;
```

#### Remove User Role

```sql
-- Reset to default 'user' role
UPDATE user_roles SET role = 'user', updated_at = NOW()
WHERE user_id = 'USER_ID';

-- Or delete entirely (user will get 'user' role on next login)
DELETE FROM user_roles WHERE user_id = 'USER_ID';
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Daily Quest Database Deployment

Apply Supabase migrations before deploying application code that uses Daily Quest:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

Then verify that anonymous users cannot execute point or redemption functions:

```bash
npm run test:daily-quest:security
```

The point-awarding "money paths" and the giveaway Draw/Entry paths have
integration suites that run against a **local or staging** Supabase only (the
ledger is immutable — never point them at production):

```bash
QUEST_TEST_SUPABASE_URL=http://127.0.0.1:54321 \
QUEST_TEST_SERVICE_ROLE_KEY=<local service role key> \
npm run test:daily-quest:money

QUEST_TEST_SUPABASE_URL=http://127.0.0.1:54321 \
QUEST_TEST_SERVICE_ROLE_KEY=<local service role key> \
npm run test:giveaway:draws
```

The security audit must print `PASS` for both redemption functions before the
feature is released.
