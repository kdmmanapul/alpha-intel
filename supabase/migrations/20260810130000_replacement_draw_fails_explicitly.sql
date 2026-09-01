-- A replacement draw that finds no eligible non-winning entry used to record
-- the draw and return success while silently selecting no one, leaving the
-- disqualified winner un-replaced. It now raises instead; the RAISE aborts
-- the transaction, so no draw record survives a failed replacement.
-- Full-body CREATE OR REPLACE per ADR 0001; only the replacement branch's
-- NOT FOUND handling changed.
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

    IF NOT FOUND THEN
      RAISE EXCEPTION 'No eligible entries remain for a replacement draw';
    END IF;

    INSERT INTO public.giveaway_winners (giveaway_id, draw_id, entry_id, prize_id, prize_position, masked_name, replaces_winner_id)
    VALUES (target_giveaway_id, draw_id, entry_row.id, prize_row.prize_id, prize_row.prize_position,
      public.mask_giveaway_name(COALESCE(entry_row.discord_name_snapshot, entry_row.display_name_snapshot)), replacement_winner_id);
    UPDATE public.giveaway_winners SET status = 'replaced', updated_at = now() WHERE id = replacement_winner_id;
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
