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

### Running Migrations

To apply database migrations (creates tables, RLS policies, etc.):

```bash
npx supabase db push
```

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

| Role | Permissions |
|------|-------------|
| `user` | Default role, basic access |
| `premium` | Access to courses |
| `admin` | Full access (courses, articles, management) |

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
  "YOUR_DISCORD_ADMIN_ROLE_ID": UserRole.ADMIN,
  "YOUR_DISCORD_MEXC_VERIFIED_ROLE_ID": UserRole.MEXC_VERIFIED,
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
