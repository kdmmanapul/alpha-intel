CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.giveaway_is_admin(check_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = check_user_id AND role IN ('admin', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.giveaway_is_verified(check_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = check_user_id
      AND discord_roles @> ARRAY['1393448464884699248']::text[]
  );
$$;

CREATE TABLE public.giveaways (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL,
  rules text NOT NULL DEFAULT '',
  eligibility_copy text NOT NULL DEFAULT '',
  claim_instructions text NOT NULL DEFAULT '',
  cover_image_url text,
  cover_image_path text,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'cancelled', 'drawn', 'archived')),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at)
);

CREATE TABLE public.giveaway_prizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  giveaway_id uuid NOT NULL REFERENCES public.giveaways(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 100),
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.giveaway_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  giveaway_id uuid NOT NULL REFERENCES public.giveaways(id) ON DELETE CASCADE,
  title text NOT NULL,
  instructions text NOT NULL DEFAULT '',
  action_url text,
  proof_label text,
  requires_review boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (NOT requires_review OR proof_label IS NOT NULL)
);

CREATE TABLE public.giveaway_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  giveaway_id uuid NOT NULL REFERENCES public.giveaways(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review', 'eligible', 'rejected', 'withdrawn')),
  display_name_snapshot text NOT NULL,
  discord_name_snapshot text,
  discord_user_id_snapshot text,
  email_snapshot text,
  contact_number_snapshot text,
  country_snapshot text,
  rejection_reason text,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  withdrawn_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (giveaway_id, user_id)
);

CREATE TABLE public.giveaway_task_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL REFERENCES public.giveaway_entries(id) ON DELETE CASCADE,
  task_id uuid NOT NULL REFERENCES public.giveaway_tasks(id) ON DELETE CASCADE,
  proof_text text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected')),
  rejection_reason text,
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (entry_id, task_id)
);

CREATE TABLE public.giveaway_draws (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  giveaway_id uuid NOT NULL REFERENCES public.giveaways(id) ON DELETE CASCADE,
  draw_type text NOT NULL CHECK (draw_type IN ('initial', 'replacement')),
  seed text NOT NULL,
  algorithm_version text NOT NULL DEFAULT 'hmac-sha256-v1',
  eligible_entry_count integer NOT NULL,
  entrant_snapshot_hash text NOT NULL,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX giveaway_one_initial_draw
  ON public.giveaway_draws(giveaway_id) WHERE draw_type = 'initial';

CREATE TABLE public.giveaway_winners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  giveaway_id uuid NOT NULL REFERENCES public.giveaways(id) ON DELETE CASCADE,
  draw_id uuid NOT NULL REFERENCES public.giveaway_draws(id) ON DELETE CASCADE,
  entry_id uuid NOT NULL REFERENCES public.giveaway_entries(id),
  prize_id uuid NOT NULL REFERENCES public.giveaway_prizes(id),
  prize_position integer NOT NULL,
  masked_name text NOT NULL,
  status text NOT NULL DEFAULT 'selected'
    CHECK (status IN ('selected', 'notified', 'claimed', 'fulfilled', 'disqualified', 'expired', 'replaced')),
  replaces_winner_id uuid REFERENCES public.giveaway_winners(id),
  status_note text,
  selected_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (giveaway_id, entry_id)
);

CREATE INDEX giveaway_entries_status_idx ON public.giveaway_entries(giveaway_id, status);
CREATE INDEX giveaway_submissions_status_idx ON public.giveaway_task_submissions(entry_id, status);
CREATE INDEX giveaway_winners_status_idx ON public.giveaway_winners(giveaway_id, status);
CREATE INDEX giveaways_status_schedule_idx ON public.giveaways(status, starts_at, ends_at);

ALTER TABLE public.giveaways ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_task_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_winners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads published giveaways" ON public.giveaways FOR SELECT
USING (status IN ('published', 'drawn', 'archived') OR public.giveaway_is_admin());
CREATE POLICY "Admins manage giveaways" ON public.giveaways FOR ALL
USING (public.giveaway_is_admin()) WITH CHECK (public.giveaway_is_admin());

CREATE POLICY "Public reads giveaway prizes" ON public.giveaway_prizes FOR SELECT
USING (EXISTS (SELECT 1 FROM public.giveaways g WHERE g.id = giveaway_id AND g.status IN ('published', 'drawn', 'archived')) OR public.giveaway_is_admin());
CREATE POLICY "Admins manage giveaway prizes" ON public.giveaway_prizes FOR ALL
USING (public.giveaway_is_admin()) WITH CHECK (public.giveaway_is_admin());

CREATE POLICY "Public reads giveaway tasks" ON public.giveaway_tasks FOR SELECT
USING (EXISTS (SELECT 1 FROM public.giveaways g WHERE g.id = giveaway_id AND g.status IN ('published', 'drawn', 'archived')) OR public.giveaway_is_admin());
CREATE POLICY "Admins manage giveaway tasks" ON public.giveaway_tasks FOR ALL
USING (public.giveaway_is_admin()) WITH CHECK (public.giveaway_is_admin());

CREATE POLICY "Members read own giveaway entries" ON public.giveaway_entries FOR SELECT
USING (auth.uid() = user_id OR public.giveaway_is_admin());
CREATE POLICY "Verified members create giveaway entries" ON public.giveaway_entries FOR INSERT
WITH CHECK (auth.uid() = user_id AND public.giveaway_is_verified());
CREATE POLICY "Members update own giveaway entries" ON public.giveaway_entries FOR UPDATE
USING (auth.uid() = user_id OR public.giveaway_is_admin())
WITH CHECK (auth.uid() = user_id OR public.giveaway_is_admin());
CREATE POLICY "Admins delete giveaway entries" ON public.giveaway_entries FOR DELETE
USING (public.giveaway_is_admin());

CREATE POLICY "Members read own task submissions" ON public.giveaway_task_submissions FOR SELECT
USING (EXISTS (SELECT 1 FROM public.giveaway_entries e WHERE e.id = entry_id AND (e.user_id = auth.uid() OR public.giveaway_is_admin())));
CREATE POLICY "Members create own task submissions" ON public.giveaway_task_submissions FOR INSERT
WITH CHECK (EXISTS (SELECT 1 FROM public.giveaway_entries e WHERE e.id = entry_id AND e.user_id = auth.uid()));
CREATE POLICY "Members update own task submissions" ON public.giveaway_task_submissions FOR UPDATE
USING (EXISTS (SELECT 1 FROM public.giveaway_entries e WHERE e.id = entry_id AND (e.user_id = auth.uid() OR public.giveaway_is_admin())))
WITH CHECK (EXISTS (SELECT 1 FROM public.giveaway_entries e WHERE e.id = entry_id AND (e.user_id = auth.uid() OR public.giveaway_is_admin())));

CREATE POLICY "Admins read giveaway draws" ON public.giveaway_draws FOR SELECT USING (public.giveaway_is_admin());
CREATE POLICY "Public reads giveaway winners" ON public.giveaway_winners FOR SELECT
USING (EXISTS (SELECT 1 FROM public.giveaways g WHERE g.id = giveaway_id AND g.status IN ('drawn', 'archived')) OR public.giveaway_is_admin());
CREATE POLICY "Admins manage giveaway winners" ON public.giveaway_winners FOR ALL
USING (public.giveaway_is_admin()) WITH CHECK (public.giveaway_is_admin());

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('giveaways', 'giveaways', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public reads giveaway images" ON storage.objects FOR SELECT
USING (bucket_id = 'giveaways');
CREATE POLICY "Admins upload giveaway images" ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'giveaways' AND public.giveaway_is_admin());
CREATE POLICY "Admins update giveaway images" ON storage.objects FOR UPDATE
USING (bucket_id = 'giveaways' AND public.giveaway_is_admin());
CREATE POLICY "Admins delete giveaway images" ON storage.objects FOR DELETE
USING (bucket_id = 'giveaways' AND public.giveaway_is_admin());

CREATE OR REPLACE FUNCTION public.mask_giveaway_name(input_name text)
RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN input_name IS NULL OR length(trim(input_name)) = 0 THEN 'Member'
    WHEN length(trim(input_name)) <= 2 THEN left(trim(input_name), 1) || '*'
    ELSE left(trim(input_name), 2) || repeat('*', LEAST(6, length(trim(input_name)) - 2))
  END;
$$;

CREATE OR REPLACE FUNCTION public.draw_giveaway(
  target_giveaway_id uuid,
  replacement_winner_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor_id uuid := auth.uid();
  giveaway_row public.giveaways%ROWTYPE;
  draw_id uuid;
  draw_seed text := encode(gen_random_bytes(32), 'hex');
  eligible_ids text;
  eligible_count integer;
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

  SELECT string_agg(e.id::text, ',' ORDER BY e.id), count(*)
  INTO eligible_ids, eligible_count
  FROM public.giveaway_entries e
  WHERE e.giveaway_id = target_giveaway_id AND e.status = 'eligible'
    AND NOT EXISTS (SELECT 1 FROM public.giveaway_winners w WHERE w.giveaway_id = target_giveaway_id AND w.entry_id = e.id);

  INSERT INTO public.giveaway_draws (
    giveaway_id, draw_type, seed, eligible_entry_count, entrant_snapshot_hash, created_by
  ) VALUES (
    target_giveaway_id,
    CASE WHEN replacement_winner_id IS NULL THEN 'initial' ELSE 'replacement' END,
    draw_seed,
    eligible_count,
    encode(digest(COALESCE(eligible_ids, ''), 'sha256'), 'hex'),
    actor_id
  ) RETURNING id INTO draw_id;

  IF replacement_winner_id IS NOT NULL THEN
    SELECT w.prize_id, w.prize_position INTO prize_row
    FROM public.giveaway_winners w WHERE w.id = replacement_winner_id;

    SELECT e.* INTO entry_row
    FROM public.giveaway_entries e
    WHERE e.giveaway_id = target_giveaway_id AND e.status = 'eligible'
      AND NOT EXISTS (SELECT 1 FROM public.giveaway_winners w WHERE w.giveaway_id = target_giveaway_id AND w.entry_id = e.id)
    ORDER BY encode(hmac(e.id::text, draw_seed, 'sha256'), 'hex')
    LIMIT 1;

    IF FOUND THEN
      INSERT INTO public.giveaway_winners (giveaway_id, draw_id, entry_id, prize_id, prize_position, masked_name, replaces_winner_id)
      VALUES (target_giveaway_id, draw_id, entry_row.id, prize_row.prize_id, prize_row.prize_position,
        public.mask_giveaway_name(COALESCE(entry_row.discord_name_snapshot, entry_row.display_name_snapshot)), replacement_winner_id);
      UPDATE public.giveaway_winners SET status = 'replaced', updated_at = now() WHERE id = replacement_winner_id;
    END IF;
  ELSE
    FOR prize_row IN SELECT * FROM public.giveaway_prizes WHERE giveaway_id = target_giveaway_id ORDER BY sort_order, created_at LOOP
      FOR slot_index IN 1..prize_row.quantity LOOP
        SELECT e.* INTO entry_row
        FROM public.giveaway_entries e
        WHERE e.giveaway_id = target_giveaway_id AND e.status = 'eligible'
          AND NOT EXISTS (SELECT 1 FROM public.giveaway_winners w WHERE w.giveaway_id = target_giveaway_id AND w.entry_id = e.id)
        ORDER BY encode(hmac(e.id::text, draw_seed, 'sha256'), 'hex')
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
