-- In-app account deletion (Apple App Review 5.1.1(v), Google Play account
-- deletion policy).
--
-- DELETE /api/account calls auth.admin.deleteUser(), which deletes the row in
-- auth.users. Every foreign key that points at that row then runs its
-- ON DELETE action. Before this migration several of those foreign keys had
-- no ON DELETE action (NO ACTION), so the delete failed for any member who had
-- ever reviewed, created or processed something, and for any member who had
-- won a giveaway.
--
-- What the delete does once this migration is applied:
--
--   Removed (the member's own data, ON DELETE CASCADE, unchanged):
--     user_roles, trades, basic_trades, basic_journal_settings, pending_uploads,
--     quest_submissions, point_accounts, member_streaks, streak_awards,
--     reward_redemptions, social_links, social_link_codes, giveaway_entries
--     (with its giveaway_task_submissions and giveaway_tickets), and the
--     profile metadata stored on auth.users itself.
--
--   Kept, with the link to the member removed (ON DELETE SET NULL):
--     * Rows the member created or reviewed for OTHER members (section 1).
--     * point_transactions: already SET NULL since
--       20260611100000_harden_daily_quests.sql. The ledger stays complete and
--       append-only; prevent_point_transaction_mutation() already allows the
--       one change a cascade makes (a reference going from a value to NULL).
--       No change is needed here, so the trigger is deliberately left alone.
--     * giveaway_winners (section 2) and social_account_bindings (section 3).
--
--   Kept unchanged (no foreign key to auth.users, so nothing blocks the delete):
--     * auth_account_recovery_audit: append-only security audit trail of
--       super-admin email recoveries. It stores target_user_id and old/new
--       email. Kept for security/fraud purposes; its immutability trigger is
--       left in place. Retention must be described in the privacy policy.
--     * contact_messages: not linked to an account at all.
--
-- Storage: every bucket (articles, courses, giveaways, kol-partners,
-- properties) is admin-write-only, so members own no storage objects.
-- Admin accounts are refused by the API, so storage ownership never blocks a
-- member deletion.
--
-- Re-runnable: each foreign key is located by table + column (whatever its
-- current name is), dropped, and re-added under a fixed name.

DO $$
DECLARE
  target record;
  existing record;
  relation regclass;
BEGIN
  FOR target IN
    SELECT * FROM (VALUES
      -- -----------------------------------------------------------------
      -- 1. Authorship / actor columns that point at auth.users.
      --    These record WHO on the staff side did something to content or
      --    to another member's record. When that person deletes their
      --    account, the content and the other member's record must survive;
      --    only the pointer to the deleted person is cleared.
      --    giveaways.created_by and giveaway_draws.created_by were NOT NULL,
      --    so they also become nullable.
      -- -----------------------------------------------------------------
      ('articles',                  'author_id',    'auth.users'),
      ('courses',                   'author_id',    'auth.users'),
      ('giveaways',                 'created_by',   'auth.users'),
      ('giveaway_draws',            'created_by',   'auth.users'),
      ('giveaway_task_submissions', 'reviewed_by',  'auth.users'),
      ('daily_quests',              'created_by',   'auth.users'),
      ('quest_submissions',         'reviewed_by',  'auth.users'),
      ('streak_milestones',         'created_by',   'auth.users'),
      ('quest_rewards',             'created_by',   'auth.users'),
      ('reward_redemptions',        'processed_by', 'auth.users'),

      -- -----------------------------------------------------------------
      -- 2. Giveaway fairness records.
      --    giveaway_winners.entry_id had no ON DELETE action, so a member who
      --    had ever been drawn could not be deleted (their entry cascades
      --    away with them and the winner row blocked it). The winner row is
      --    the public, audited result of a seeded draw (giveaway_draws keeps
      --    the seed and the entrant snapshot hash), so it must not disappear.
      --    Clearing entry_id keeps the prize slot, masked name, status and
      --    status notes, while every personal snapshot (name, email, phone,
      --    country, Discord id) is deleted with the entry. An admin can then
      --    disqualify the row and run a replacement draw as usual.
      --    UNIQUE (giveaway_id, entry_id) treats NULLs as distinct, so several
      --    deleted winners in one giveaway do not conflict.
      -- -----------------------------------------------------------------
      ('giveaway_winners',          'entry_id',     'public.giveaway_entries'),

      -- -----------------------------------------------------------------
      -- 3. Social account bindings (anti-fraud).
      --    social_account_bindings remembers which member a Facebook or
      --    Instagram account was first bound to, so one social account cannot
      --    be passed between members to farm points and raffle tickets.
      --    With ON DELETE CASCADE, a member could spend their points, delete
      --    the account, sign up again and re-link the same social account;
      --    the backfill would then credit the same past comments a second
      --    time. With SET NULL the binding survives as an anonymous tombstone
      --    (platform + platform-scoped account id only, no member id), and
      --    enforce_social_account_binding() already refuses to bind it to
      --    anyone else (NULL IS DISTINCT FROM any member id). An admin can
      --    release it by deleting the row, as documented in
      --    20261111090000_security_review_fixes.sql.
      --    The platform account id is personal data kept for fraud
      --    prevention; this is disclosed in the privacy policy.
      -- -----------------------------------------------------------------
      ('social_account_bindings',   'user_id',      'auth.users')
    ) AS t(table_name, column_name, referenced_table)
  LOOP
    relation := to_regclass(format('public.%I', target.table_name));
    IF relation IS NULL THEN
      RAISE NOTICE 'account_deletion: skipping missing table public.%', target.table_name;
      CONTINUE;
    END IF;

    -- Drop every single-column foreign key on this column, whatever it is called.
    FOR existing IN
      SELECT con.conname
      FROM pg_constraint con
      JOIN pg_attribute att
        ON att.attrelid = con.conrelid
       AND att.attnum = con.conkey[1]
      WHERE con.conrelid = relation
        AND con.contype = 'f'
        AND cardinality(con.conkey) = 1
        AND att.attname = target.column_name
    LOOP
      EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT IF EXISTS %I',
        target.table_name, existing.conname);
    END LOOP;

    -- SET NULL needs a nullable column (no-op where it already is nullable).
    EXECUTE format('ALTER TABLE public.%I ALTER COLUMN %I DROP NOT NULL',
      target.table_name, target.column_name);

    EXECUTE format(
      'ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES %s(id) ON DELETE SET NULL',
      target.table_name,
      target.table_name || '_' || target.column_name || '_fkey',
      target.column_name,
      target.referenced_table
    );
  END LOOP;
END $$;

COMMENT ON COLUMN public.giveaway_winners.entry_id IS
  'NULL when the winning member deleted their account; the winner row is kept as the audited draw result.';
COMMENT ON COLUMN public.social_account_bindings.user_id IS
  'NULL when the bound member deleted their account; the binding remains as an anti-fraud tombstone.';
