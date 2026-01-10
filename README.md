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

Create a `.env.local` file with your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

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

### Setting Up Admin Users

Admin users can create, edit, and delete articles. To make a user an admin:

1. First, register a user account through the app
2. Go to Supabase Dashboard > Authentication > Users
3. Find your user and copy their UUID
4. Go to SQL Editor and run:

```sql
INSERT INTO user_roles (user_id, role)
VALUES ('your-user-uuid-here', 'admin');
```

To verify the role was added:

```sql
SELECT * FROM user_roles;
```

To remove admin access:

```sql
DELETE FROM user_roles WHERE user_id = 'your-user-uuid-here';
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
