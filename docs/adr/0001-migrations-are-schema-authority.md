# Migrations are the single schema authority

The repo carried two competing paths for getting schema to the database: versioned files in `supabase/migrations/` applied via `npx supabase db push`, and `supabase/schema-sync.sql`, whose header described it as the paste-and-run script to bring any database up to date. The two had already diverged — schema-sync contains none of the quests or giveaways objects, so following its instructions produced a silently incomplete database. We decided (2026-08-10, while finalizing Quests) that migrations are the only authoritative path: `schema-sync.sql` is demoted to a legacy convenience script and must not be extended, and the README documents `db push` as the sole deploy step.

## Considered Options

- **Maintain both in sync** — rejected: doubles the surface for every schema change, and the divergence had already happened once.
- **schema-sync only** — rejected: loses migration ordering and history, which the hardening migrations (function signature drops, grant tightening) depend on.
