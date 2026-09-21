-- Social verification (Engagement Quests + Social Links) and giveaway Raffle Tickets.
--
-- Two related changes:
--   1. Quests gain an 'engagement' type verified against Facebook/Instagram webhooks.
--      Members prove control of a social account once (a Social Link), then every later
--      comment or tagged repost credits automatically. See docs/adr/0003.
--   2. Giveaways move from one-entry-one-chance to Raffle Tickets: one row per ticket,
--      so the existing seeded uniform draw keeps working unchanged over a larger pool.

-- ---------------------------------------------------------------------------
-- 1. Engagement Quests
-- ---------------------------------------------------------------------------

-- The original table-level CHECK demanded a start/end window for every non-daily
-- quest. Engagement Quests are bounded by their Target Post, not by a schedule.
DO $$
DECLARE constraint_name text;
BEGIN
  FOR constraint_name IN
    SELECT con.conname FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'public' AND rel.relname = 'daily_quests'
      AND con.contype = 'c' AND pg_get_constraintdef(con.oid) LIKE '%starts_at%'
  LOOP
    EXECUTE format('ALTER TABLE public.daily_quests DROP CONSTRAINT %I', constraint_name);
  END LOOP;
END $$;

ALTER TABLE public.daily_quests DROP CONSTRAINT IF EXISTS daily_quests_quest_type_check;
ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_quest_type_check
  CHECK (quest_type IN ('daily', 'one_time', 'engagement'));

ALTER TABLE public.daily_quests DROP CONSTRAINT IF EXISTS daily_quests_proof_mode_check;
ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_proof_mode_check
  CHECK (proof_mode IN ('instant', 'manual_review', 'auto_check', 'social_verified'));

ALTER TABLE public.daily_quests
  ADD COLUMN IF NOT EXISTS social_platform text,
  ADD COLUMN IF NOT EXISTS target_post_id text,
  ADD COLUMN IF NOT EXISTS target_post_url text,
  ADD COLUMN IF NOT EXISTS engagement_kind text;

ALTER TABLE public.daily_quests DROP CONSTRAINT IF EXISTS daily_quests_social_platform_check;
ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_social_platform_check
  CHECK (social_platform IS NULL OR social_platform IN ('facebook', 'instagram'));

ALTER TABLE public.daily_quests DROP CONSTRAINT IF EXISTS daily_quests_engagement_kind_check;
ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_engagement_kind_check
  CHECK (engagement_kind IS NULL OR engagement_kind IN ('comment', 'tagged_repost'));

-- A socially verified quest is meaningless without a Target Post to watch.
ALTER TABLE public.daily_quests DROP CONSTRAINT IF EXISTS daily_quests_social_target_check;
ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_social_target_check
  CHECK (
    proof_mode <> 'social_verified'
    OR (social_platform IS NOT NULL AND engagement_kind IS NOT NULL
        AND length(trim(COALESCE(target_post_id, ''))) > 0)
  );

-- Only Instagram reports caption mentions, so tagged reposts are Instagram-only.
ALTER TABLE public.daily_quests DROP CONSTRAINT IF EXISTS daily_quests_repost_is_instagram_check;
ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_repost_is_instagram_check
  CHECK (engagement_kind <> 'tagged_repost' OR social_platform = 'instagram');

-- Re-establish the schedule rule, now exempting engagement quests.
ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_schedule_check
  CHECK (
    quest_type IN ('daily', 'engagement')
    OR (starts_at IS NOT NULL AND ends_at IS NOT NULL AND ends_at > starts_at)
  );

-- Socially verified quests carry no member-submitted proof, so relax the
-- proof_type/proof_label pairing that manual_review and auto_check still need.
DO $$
DECLARE constraint_name text;
BEGIN
  FOR constraint_name IN
    SELECT con.conname FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    WHERE nsp.nspname = 'public' AND rel.relname = 'daily_quests'
      AND con.contype = 'c' AND pg_get_constraintdef(con.oid) LIKE '%proof_label%'
  LOOP
    EXECUTE format('ALTER TABLE public.daily_quests DROP CONSTRAINT %I', constraint_name);
  END LOOP;
END $$;

ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_proof_fields_check
  CHECK (
    proof_mode IN ('instant', 'social_verified')
    OR (proof_type IS NOT NULL AND length(trim(COALESCE(proof_label, ''))) > 0)
  );

CREATE INDEX IF NOT EXISTS daily_quests_target_post_idx
  ON public.daily_quests(social_platform, target_post_id)
  WHERE proof_mode = 'social_verified';

-- ---------------------------------------------------------------------------
-- 2. Social Links
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('facebook', 'instagram')),
  -- Facebook gives an app-scoped id only; Instagram also gives a username.
  external_id text NOT NULL,
  username text,
  linked_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- One social account per member per platform, and one member per social account.
  UNIQUE (user_id, platform),
  UNIQUE (platform, external_id)
);

CREATE INDEX IF NOT EXISTS social_links_user_idx ON public.social_links(user_id);

-- Short-lived, single-use codes. They are posted publicly as a comment, so a
-- long-lived code would let a stranger claim another member's link.
CREATE TABLE IF NOT EXISTS public.social_link_codes (
  code text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('facebook', 'instagram')),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS social_link_codes_user_idx
  ON public.social_link_codes(user_id, platform) WHERE consumed_at IS NULL;

ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_link_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read own social links" ON public.social_links FOR SELECT
USING ((select auth.uid()) = user_id OR public.quest_is_admin());
CREATE POLICY "Members delete own social links" ON public.social_links FOR DELETE
USING ((select auth.uid()) = user_id OR public.quest_is_admin());
CREATE POLICY "Members read own link codes" ON public.social_link_codes FOR SELECT
USING ((select auth.uid()) = user_id OR public.quest_is_admin());

-- Links are only ever written by the webhook handler, which runs as service_role.
REVOKE INSERT, UPDATE ON public.social_links FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.social_link_codes FROM anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Giveaway Bonus Actions and Raffle Tickets
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.giveaway_bonus_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  giveaway_id uuid NOT NULL REFERENCES public.giveaways(id) ON DELETE CASCADE,
  title text NOT NULL,
  social_platform text NOT NULL CHECK (social_platform IN ('facebook', 'instagram')),
  target_post_id text NOT NULL,
  target_post_url text,
  engagement_kind text NOT NULL CHECK (engagement_kind IN ('comment', 'tagged_repost')),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (engagement_kind <> 'tagged_repost' OR social_platform = 'instagram')
);

CREATE INDEX IF NOT EXISTS giveaway_bonus_actions_giveaway_idx
  ON public.giveaway_bonus_actions(giveaway_id, sort_order);
CREATE INDEX IF NOT EXISTS giveaway_bonus_actions_target_idx
  ON public.giveaway_bonus_actions(social_platform, target_post_id);

-- One row per Raffle Ticket. Storing tickets as rows lets draw_giveaway keep its
-- existing uniform seeded selection instead of gaining weighted-selection code.
CREATE TABLE IF NOT EXISTS public.giveaway_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  giveaway_id uuid NOT NULL REFERENCES public.giveaways(id) ON DELETE CASCADE,
  entry_id uuid NOT NULL REFERENCES public.giveaway_entries(id) ON DELETE CASCADE,
  source text NOT NULL CHECK (source IN ('entry', 'bonus_action')),
  bonus_action_id uuid REFERENCES public.giveaway_bonus_actions(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((source = 'entry') = (bonus_action_id IS NULL))
);

CREATE INDEX IF NOT EXISTS giveaway_tickets_giveaway_idx ON public.giveaway_tickets(giveaway_id);
CREATE INDEX IF NOT EXISTS giveaway_tickets_entry_idx ON public.giveaway_tickets(entry_id);
CREATE INDEX IF NOT EXISTS giveaway_tickets_bonus_action_idx
  ON public.giveaway_tickets(bonus_action_id) WHERE bonus_action_id IS NOT NULL;

-- Exactly one entry ticket per entry, and at most one ticket per bonus action.
CREATE UNIQUE INDEX IF NOT EXISTS giveaway_tickets_entry_unique
  ON public.giveaway_tickets(entry_id) WHERE source = 'entry';
CREATE UNIQUE INDEX IF NOT EXISTS giveaway_tickets_bonus_unique
  ON public.giveaway_tickets(entry_id, bonus_action_id) WHERE source = 'bonus_action';

ALTER TABLE public.giveaway_bonus_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads giveaway bonus actions" ON public.giveaway_bonus_actions FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.giveaways g WHERE g.id = giveaway_id
          AND g.status IN ('published', 'drawn', 'archived'))
  OR public.giveaway_is_admin()
);
CREATE POLICY "Admins manage giveaway bonus actions" ON public.giveaway_bonus_actions FOR ALL
USING (public.giveaway_is_admin()) WITH CHECK (public.giveaway_is_admin());

CREATE POLICY "Members read own tickets" ON public.giveaway_tickets FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.giveaway_entries e WHERE e.id = entry_id
          AND (e.user_id = (select auth.uid()) OR public.giveaway_is_admin()))
);

REVOKE INSERT, UPDATE, DELETE ON public.giveaway_tickets FROM anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Ticket minting
-- ---------------------------------------------------------------------------

-- An Entry is worth exactly one ticket, minted the moment it becomes eligible.
CREATE OR REPLACE FUNCTION public.mint_entry_ticket()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'eligible' THEN
    INSERT INTO public.giveaway_tickets (giveaway_id, entry_id, source)
    VALUES (NEW.giveaway_id, NEW.id, 'entry')
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS giveaway_entries_mint_ticket ON public.giveaway_entries;
CREATE TRIGGER giveaway_entries_mint_ticket
AFTER INSERT OR UPDATE OF status ON public.giveaway_entries
FOR EACH ROW EXECUTE FUNCTION public.mint_entry_ticket();

-- Called by the webhook handler once a Bonus Action is verified for a member.
-- Idempotent: replaying the same webhook delivery cannot mint a second ticket.
CREATE OR REPLACE FUNCTION public.mint_bonus_action_ticket(
  p_bonus_action_id uuid,
  p_user_id uuid
)
RETURNS public.giveaway_tickets
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  action_row public.giveaway_bonus_actions%ROWTYPE;
  giveaway_row public.giveaways%ROWTYPE;
  entry_row public.giveaway_entries%ROWTYPE;
  ticket public.giveaway_tickets%ROWTYPE;
BEGIN
  SELECT * INTO action_row FROM public.giveaway_bonus_actions WHERE id = p_bonus_action_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Bonus action not found'; END IF;

  SELECT * INTO giveaway_row FROM public.giveaways WHERE id = action_row.giveaway_id;
  IF giveaway_row.status <> 'published' THEN RAISE EXCEPTION 'Giveaway is not open'; END IF;
  IF now() < giveaway_row.starts_at OR now() > giveaway_row.ends_at THEN
    RAISE EXCEPTION 'Giveaway is not accepting entries';
  END IF;

  -- Bonus tickets are additive to an Entry, never a substitute for one.
  SELECT * INTO entry_row FROM public.giveaway_entries
  WHERE giveaway_id = action_row.giveaway_id AND user_id = p_user_id;
  IF NOT FOUND OR entry_row.status <> 'eligible' THEN
    RAISE EXCEPTION 'Member has no eligible entry for this giveaway';
  END IF;

  INSERT INTO public.giveaway_tickets (giveaway_id, entry_id, source, bonus_action_id)
  VALUES (action_row.giveaway_id, entry_row.id, 'bonus_action', action_row.id)
  ON CONFLICT DO NOTHING
  RETURNING * INTO ticket;

  IF ticket.id IS NULL THEN
    SELECT * INTO ticket FROM public.giveaway_tickets
    WHERE entry_id = entry_row.id AND bonus_action_id = action_row.id;
  END IF;

  RETURN ticket;
END;
$$;

REVOKE ALL ON FUNCTION public.mint_bonus_action_ticket(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mint_bonus_action_ticket(uuid, uuid) TO service_role;

-- Backfill: every existing eligible entry keeps its chance, now expressed as a ticket.
INSERT INTO public.giveaway_tickets (giveaway_id, entry_id, source)
SELECT e.giveaway_id, e.id, 'entry' FROM public.giveaway_entries e
WHERE e.status = 'eligible'
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- 5. Weighted draw
-- ---------------------------------------------------------------------------

ALTER TABLE public.giveaway_draws
  ADD COLUMN IF NOT EXISTS eligible_ticket_count integer;

-- Redrawn over Raffle Tickets instead of Entries. Two details carry the fairness
-- guarantee and must stay exactly as written:
--   * the ORDER BY hashes the TICKET id, so holding more tickets means more chances;
--   * the NOT EXISTS excludes by ENTRY, so a member holding many tickets still wins
--     at most one prize. Excluding by ticket id instead would let one member win
--     repeatedly until the giveaway_winners unique constraint aborted the draw.
CREATE OR REPLACE FUNCTION public.draw_giveaway(
  target_giveaway_id uuid,
  replacement_winner_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  actor_id uuid := auth.uid();
  giveaway_row public.giveaways%ROWTYPE;
  draw_id uuid;
  draw_seed text := encode(gen_random_bytes(32), 'hex');
  eligible_ticket_ids text;
  ticket_count integer;
  entrant_count integer;
  prize_row record;
  entry_row record;
  slot_index integer;
BEGIN
  IF actor_id IS NULL OR NOT public.giveaway_is_admin(actor_id) THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(target_giveaway_id::text, 0));
  SELECT * INTO giveaway_row FROM public.giveaways WHERE id = target_giveaway_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Giveaway not found'; END IF;
  IF giveaway_row.ends_at > now() THEN RAISE EXCEPTION 'Giveaway has not ended'; END IF;
  IF giveaway_row.status NOT IN ('published', 'drawn') THEN RAISE EXCEPTION 'Giveaway cannot be drawn'; END IF;
  IF EXISTS (SELECT 1 FROM public.giveaway_entries WHERE giveaway_id = target_giveaway_id AND status = 'pending_review') THEN
    RAISE EXCEPTION 'Pending reviews must be resolved before drawing';
  END IF;

  UPDATE public.giveaway_entries e
  SET status = 'rejected', rejection_reason = 'Discord verification is no longer active', updated_at = now()
  WHERE e.giveaway_id = target_giveaway_id AND e.status = 'eligible'
    AND NOT public.giveaway_is_verified(e.user_id);

  IF replacement_winner_id IS NULL AND EXISTS (
    SELECT 1 FROM public.giveaway_draws WHERE giveaway_id = target_giveaway_id AND draw_type = 'initial'
  ) THEN RAISE EXCEPTION 'Initial draw already completed'; END IF;

  IF replacement_winner_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.giveaway_winners
    WHERE id = replacement_winner_id AND giveaway_id = target_giveaway_id AND status IN ('disqualified', 'expired')
  ) THEN RAISE EXCEPTION 'Replacement winner is not eligible for redraw'; END IF;

  -- The snapshot must record the tickets, not the entrants: under weighting the
  -- entrant list alone no longer describes what was in the hat.
  SELECT string_agg(t.id::text, ',' ORDER BY t.id), count(*), count(DISTINCT t.entry_id)
  INTO eligible_ticket_ids, ticket_count, entrant_count
  FROM public.giveaway_tickets t
  JOIN public.giveaway_entries e ON e.id = t.entry_id
  WHERE t.giveaway_id = target_giveaway_id AND e.status = 'eligible'
    AND NOT EXISTS (
      SELECT 1 FROM public.giveaway_winners w
      WHERE w.giveaway_id = target_giveaway_id AND w.entry_id = e.id
    );

  INSERT INTO public.giveaway_draws (
    giveaway_id, draw_type, seed, eligible_entry_count, eligible_ticket_count,
    entrant_snapshot_hash, created_by
  ) VALUES (
    target_giveaway_id,
    CASE WHEN replacement_winner_id IS NULL THEN 'initial' ELSE 'replacement' END,
    draw_seed,
    COALESCE(entrant_count, 0),
    COALESCE(ticket_count, 0),
    encode(digest(COALESCE(eligible_ticket_ids, ''), 'sha256'), 'hex'),
    actor_id
  ) RETURNING id INTO draw_id;

  IF replacement_winner_id IS NOT NULL THEN
    SELECT w.prize_id, w.prize_position INTO prize_row
    FROM public.giveaway_winners w WHERE w.id = replacement_winner_id;

    SELECT e.* INTO entry_row
    FROM public.giveaway_tickets t
    JOIN public.giveaway_entries e ON e.id = t.entry_id
    WHERE t.giveaway_id = target_giveaway_id AND e.status = 'eligible'
      AND NOT EXISTS (
        SELECT 1 FROM public.giveaway_winners w
        WHERE w.giveaway_id = target_giveaway_id AND w.entry_id = e.id
      )
    ORDER BY encode(hmac(t.id::text, draw_seed, 'sha256'), 'hex')
    LIMIT 1;

    IF FOUND THEN
      INSERT INTO public.giveaway_winners (giveaway_id, draw_id, entry_id, prize_id, prize_position, masked_name, replaces_winner_id)
      VALUES (target_giveaway_id, draw_id, entry_row.id, prize_row.prize_id, prize_row.prize_position,
        public.mask_giveaway_name(COALESCE(entry_row.discord_name_snapshot, entry_row.display_name_snapshot)), replacement_winner_id);
      UPDATE public.giveaway_winners SET status = 'replaced', updated_at = now() WHERE id = replacement_winner_id;
    ELSE
      RAISE EXCEPTION 'No eligible entries remain for a replacement draw';
    END IF;
  ELSE
    FOR prize_row IN SELECT * FROM public.giveaway_prizes WHERE giveaway_id = target_giveaway_id ORDER BY sort_order, created_at LOOP
      FOR slot_index IN 1..prize_row.quantity LOOP
        SELECT e.* INTO entry_row
        FROM public.giveaway_tickets t
        JOIN public.giveaway_entries e ON e.id = t.entry_id
        WHERE t.giveaway_id = target_giveaway_id AND e.status = 'eligible'
          AND NOT EXISTS (
            SELECT 1 FROM public.giveaway_winners w
            WHERE w.giveaway_id = target_giveaway_id AND w.entry_id = e.id
          )
        ORDER BY encode(hmac(t.id::text, draw_seed, 'sha256'), 'hex')
        LIMIT 1;
        EXIT WHEN NOT FOUND;
        INSERT INTO public.giveaway_winners (giveaway_id, draw_id, entry_id, prize_id, prize_position, masked_name)
        VALUES (target_giveaway_id, draw_id, entry_row.id, prize_row.id, slot_index,
          public.mask_giveaway_name(COALESCE(entry_row.discord_name_snapshot, entry_row.display_name_snapshot)));
      END LOOP;
    END LOOP;
    UPDATE public.giveaways SET status = 'drawn', updated_at = now() WHERE id = target_giveaway_id;
  END IF;

  RETURN draw_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.draw_giveaway(uuid, uuid) TO authenticated;
