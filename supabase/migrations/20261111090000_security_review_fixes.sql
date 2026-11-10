-- Security review fixes (2026-11-11).
--
-- Supabase's default privileges grant EXECUTE on every new public function,
-- and ALL on every new public table, directly to `anon` and `authenticated`.
-- `REVOKE ... FROM PUBLIC` does not remove those direct grants, so anything
-- below that must be server-only is revoked from both roles explicitly.

-- ---------------------------------------------------------------------------
-- 1. Server-only money/ticket functions were callable from the browser.
--    award_quest_submission had no caller check, so any member could accept
--    their own submission (or a rejected one) and mint points.
--    mint_bonus_action_ticket took any user id, minting raffle tickets.
--    Every legitimate caller uses the service-role client.
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.award_quest_submission(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.award_quest_submission(uuid, uuid) TO service_role;

REVOKE ALL ON FUNCTION public.mint_bonus_action_ticket(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mint_bonus_action_ticket(uuid, uuid) TO service_role;

-- Already guarded internally (p_actor is only trusted for service_role), but
-- there is no reason for clients to reach it at all.
REVOKE ALL ON FUNCTION public.adjust_member_points(uuid, integer, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.adjust_member_points(uuid, integer, text, uuid) TO service_role;

-- ---------------------------------------------------------------------------
-- 2. Role changes are server-only. "Admins can manage roles" FOR ALL let any
--    admin (or a stolen admin session) promote themselves to super_admin via
--    PostgREST, then demote real super admins and unlock account recovery.
--    All legitimate writes (OAuth callback, Discord sync, the signup trigger)
--    run as service_role or SECURITY DEFINER.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can read roles" ON public.user_roles;
CREATE POLICY "Admins can read roles" ON public.user_roles FOR SELECT
USING (public.is_admin_bypass());
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.user_roles FROM anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. pending_uploads: any member could insert a row naming any bucket/path,
--    and the next admin cleanup would delete that file with admin storage
--    rights. Rows are written only by the admin course-upload routes.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can insert their own pending uploads" ON public.pending_uploads;
DROP POLICY IF EXISTS "Users can update their own pending uploads" ON public.pending_uploads;
DROP POLICY IF EXISTS "Users can delete their own pending uploads" ON public.pending_uploads;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.pending_uploads FROM anon;

-- NOT VALID: enforce on new rows without failing on any legacy row.
ALTER TABLE public.pending_uploads DROP CONSTRAINT IF EXISTS pending_uploads_courses_only;
ALTER TABLE public.pending_uploads ADD CONSTRAINT pending_uploads_courses_only
  CHECK (bucket = 'courses' AND file_path ~ '^(videos|thumbnails)/[0-9]+-[A-Za-z0-9._-]+$') NOT VALID;

-- ---------------------------------------------------------------------------
-- 4. daily_quests.auto_check_config holds the auto-check answer key. Table-
--    level SELECT let any member read it straight from PostgREST. All app
--    queries use the service role, which is unaffected by column grants.
-- ---------------------------------------------------------------------------
REVOKE SELECT ON public.daily_quests FROM anon, authenticated;
GRANT SELECT (
  id, title, description, instructions, action_url, points, quest_type,
  eligibility, proof_mode, proof_type, proof_label, status, starts_at, ends_at,
  sort_order, created_at, updated_at, category, icon,
  max_completions, social_platform, target_post_id, target_post_url,
  engagement_kind
) ON public.daily_quests TO anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.daily_quests FROM anon;

-- ---------------------------------------------------------------------------
-- 5. Giveaway winners change only through draw_giveaway (SECURITY DEFINER)
--    and the admin API (service role), which enforces forward-only status
--    transitions. Direct writes let an admin insert/delete winners and skip
--    the audited draw entirely.
-- ---------------------------------------------------------------------------
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.giveaway_winners FROM anon, authenticated;

-- ---------------------------------------------------------------------------
-- 6. max_completions ("first N members") was check-then-act in the API, so
--    concurrent submissions could exceed N. Enforce it where points are
--    awarded, under a row lock on the quest so concurrent awards serialize.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_quest_completion_cap()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  cap integer;
  accepted_count integer;
BEGIN
  IF NEW.status <> 'accepted' THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'accepted' THEN RETURN NEW; END IF;

  SELECT max_completions INTO cap
  FROM public.daily_quests
  WHERE id = NEW.quest_id
  FOR UPDATE;

  IF cap IS NULL THEN RETURN NEW; END IF;

  SELECT count(*) INTO accepted_count
  FROM public.quest_submissions
  WHERE quest_id = NEW.quest_id
    AND status = 'accepted'
    AND id <> NEW.id;

  IF accepted_count >= cap THEN
    RAISE EXCEPTION 'Quest is fully claimed' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.enforce_quest_completion_cap() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS quest_submissions_enforce_cap ON public.quest_submissions;
CREATE TRIGGER quest_submissions_enforce_cap
  BEFORE INSERT OR UPDATE OF status ON public.quest_submissions
  FOR EACH ROW EXECUTE FUNCTION public.enforce_quest_completion_cap();

-- ---------------------------------------------------------------------------
-- 7. One social account must credit one member, forever. Members can unlink,
--    and backfill re-credits past comments to whoever links next, so a single
--    Facebook/Instagram account could be passed between sock-puppet members
--    to farm points and raffle tickets. Remember the first member each
--    external account was bound to and refuse to bind it to anyone else.
--    The member themselves may unlink and relink freely. An admin can release
--    a binding (e.g. a genuinely transferred account) by deleting its row.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.social_account_bindings (
  platform text NOT NULL CHECK (platform IN ('facebook', 'instagram')),
  external_id text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  first_bound_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (platform, external_id)
);
ALTER TABLE public.social_account_bindings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read social account bindings" ON public.social_account_bindings;
CREATE POLICY "Admins read social account bindings" ON public.social_account_bindings FOR SELECT
USING (public.is_admin_bypass());
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.social_account_bindings FROM anon, authenticated;

INSERT INTO public.social_account_bindings (platform, external_id, user_id, first_bound_at)
SELECT platform, external_id, user_id, linked_at FROM public.social_links
ON CONFLICT (platform, external_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.enforce_social_account_binding()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  bound_user uuid;
BEGIN
  INSERT INTO public.social_account_bindings (platform, external_id, user_id)
  VALUES (NEW.platform, NEW.external_id, NEW.user_id)
  ON CONFLICT (platform, external_id) DO NOTHING;

  SELECT user_id INTO bound_user
  FROM public.social_account_bindings
  WHERE platform = NEW.platform AND external_id = NEW.external_id;

  IF bound_user IS DISTINCT FROM NEW.user_id THEN
    -- unique_violation, so the app reports it as "account already taken".
    RAISE EXCEPTION 'This social account is already bound to another member'
      USING ERRCODE = '23505';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.enforce_social_account_binding() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS social_links_enforce_binding ON public.social_links;
CREATE TRIGGER social_links_enforce_binding
  BEFORE INSERT OR UPDATE OF platform, external_id, user_id ON public.social_links
  FOR EACH ROW EXECUTE FUNCTION public.enforce_social_account_binding();

-- ---------------------------------------------------------------------------
-- 8. The Basic Mode journal is a member feature (the API checks membership),
--    but RLS only checked ownership, so non-members could use it directly
--    through PostgREST. Match the `trades` policy.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users manage own basic trades" ON public.basic_trades;
CREATE POLICY "Users manage own basic trades" ON public.basic_trades
  FOR ALL USING (auth.uid() = user_id AND public.has_member_access())
  WITH CHECK (auth.uid() = user_id AND public.has_member_access());

DROP POLICY IF EXISTS "Users manage own basic journal settings" ON public.basic_journal_settings;
CREATE POLICY "Users manage own basic journal settings" ON public.basic_journal_settings
  FOR ALL USING (auth.uid() = user_id AND public.has_member_access())
  WITH CHECK (auth.uid() = user_id AND public.has_member_access());
