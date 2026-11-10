-- Daily Quest security and accounting hardening.

REVOKE ALL ON FUNCTION public.request_reward_redemption(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.refund_reward_redemption(uuid, text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.request_reward_redemption(uuid, uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.refund_reward_redemption(uuid, text, uuid, text) TO service_role;

ALTER TABLE public.quest_submissions ADD COLUMN IF NOT EXISTS occurrence_key text;

UPDATE public.quest_submissions submission
SET occurrence_key = CASE
  WHEN quest.quest_type = 'one_time' THEN 'one_time'
  ELSE submission.occurrence_date::text
END
FROM public.daily_quests quest
WHERE quest.id = submission.quest_id AND submission.occurrence_key IS NULL;

ALTER TABLE public.quest_submissions ALTER COLUMN occurrence_key SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS quest_submissions_occurrence_key_unique
  ON public.quest_submissions(quest_id, user_id, occurrence_key);

ALTER TABLE public.reward_redemptions ADD COLUMN IF NOT EXISTS request_key uuid;
CREATE UNIQUE INDEX IF NOT EXISTS reward_redemptions_request_key_unique
  ON public.reward_redemptions(user_id, request_key) WHERE request_key IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS reward_redemptions_one_active_per_reward
  ON public.reward_redemptions(user_id, reward_id) WHERE status IN ('pending', 'approved');

CREATE TABLE IF NOT EXISTS public.quest_action_limits (
  subject_key text NOT NULL,
  action_name text NOT NULL,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 1 CHECK (request_count > 0),
  PRIMARY KEY (subject_key, action_name)
);
ALTER TABLE public.quest_action_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.quest_is_admin(check_user_id uuid DEFAULT auth.uid())
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = CASE
      WHEN auth.role() = 'service_role' THEN check_user_id
      ELSE auth.uid()
    END
      AND role IN ('admin', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.quest_is_verified(check_user_id uuid DEFAULT auth.uid())
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = CASE
      WHEN auth.role() = 'service_role' THEN check_user_id
      ELSE auth.uid()
    END
      AND '1393448464884699248' = ANY(COALESCE(discord_roles, ARRAY[]::text[]))
  );
$$;

ALTER TABLE public.daily_quests
  ADD CONSTRAINT daily_quests_action_url_http_check
  CHECK (action_url IS NULL OR action_url ~* '^https?://');
ALTER TABLE public.quest_rewards
  ADD CONSTRAINT quest_rewards_image_url_http_check
  CHECK (image_url IS NULL OR image_url ~* '^https?://');

ALTER TABLE public.point_transactions ADD COLUMN IF NOT EXISTS user_reference_hash text;
UPDATE public.point_transactions
SET user_reference_hash = encode(digest(user_id::text, 'sha256'), 'hex')
WHERE user_id IS NOT NULL AND user_reference_hash IS NULL;

ALTER TABLE public.point_transactions ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.point_transactions DROP CONSTRAINT IF EXISTS point_transactions_user_id_fkey;
ALTER TABLE public.point_transactions ADD CONSTRAINT point_transactions_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.point_transactions DROP CONSTRAINT IF EXISTS point_transactions_quest_submission_id_fkey;
ALTER TABLE public.point_transactions ADD CONSTRAINT point_transactions_quest_submission_id_fkey
  FOREIGN KEY (quest_submission_id) REFERENCES public.quest_submissions(id) ON DELETE SET NULL;
ALTER TABLE public.point_transactions DROP CONSTRAINT IF EXISTS point_transactions_streak_award_fkey;
ALTER TABLE public.point_transactions ADD CONSTRAINT point_transactions_streak_award_fkey
  FOREIGN KEY (streak_award_id) REFERENCES public.streak_awards(id) ON DELETE SET NULL;
ALTER TABLE public.point_transactions DROP CONSTRAINT IF EXISTS point_transactions_redemption_fkey;
ALTER TABLE public.point_transactions ADD CONSTRAINT point_transactions_redemption_fkey
  FOREIGN KEY (redemption_id) REFERENCES public.reward_redemptions(id) ON DELETE SET NULL;
ALTER TABLE public.point_transactions DROP CONSTRAINT IF EXISTS point_transactions_created_by_fkey;
ALTER TABLE public.point_transactions ADD CONSTRAINT point_transactions_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION public.set_point_transaction_user_hash()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.user_id IS NOT NULL AND NEW.user_reference_hash IS NULL THEN
    NEW.user_reference_hash := encode(digest(NEW.user_id::text, 'sha256'), 'hex');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS point_transactions_set_user_hash ON public.point_transactions;
CREATE TRIGGER point_transactions_set_user_hash
BEFORE INSERT ON public.point_transactions
FOR EACH ROW EXECUTE FUNCTION public.set_point_transaction_user_hash();

CREATE OR REPLACE FUNCTION public.prevent_point_transaction_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Point transactions are immutable';
  END IF;
  IF NEW.amount IS DISTINCT FROM OLD.amount
    OR NEW.balance_after IS DISTINCT FROM OLD.balance_after
    OR NEW.transaction_type IS DISTINCT FROM OLD.transaction_type
    OR NEW.affects_lifetime IS DISTINCT FROM OLD.affects_lifetime
    OR NEW.reason IS DISTINCT FROM OLD.reason
    OR NEW.created_at IS DISTINCT FROM OLD.created_at
    OR NEW.metadata IS DISTINCT FROM OLD.metadata
    OR NEW.id IS DISTINCT FROM OLD.id
    OR NEW.user_reference_hash IS DISTINCT FROM OLD.user_reference_hash
    OR (NEW.user_id IS DISTINCT FROM OLD.user_id AND NOT (OLD.user_id IS NOT NULL AND NEW.user_id IS NULL))
    OR (NEW.quest_submission_id IS DISTINCT FROM OLD.quest_submission_id AND NOT (OLD.quest_submission_id IS NOT NULL AND NEW.quest_submission_id IS NULL))
    OR (NEW.streak_award_id IS DISTINCT FROM OLD.streak_award_id AND NOT (OLD.streak_award_id IS NOT NULL AND NEW.streak_award_id IS NULL))
    OR (NEW.redemption_id IS DISTINCT FROM OLD.redemption_id AND NOT (OLD.redemption_id IS NOT NULL AND NEW.redemption_id IS NULL))
    OR (NEW.created_by IS DISTINCT FROM OLD.created_by AND NOT (OLD.created_by IS NOT NULL AND NEW.created_by IS NULL))
  THEN
    RAISE EXCEPTION 'Point transactions are immutable';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.apply_streak_milestones(
  p_user_id uuid,
  p_run_start date,
  p_run_length integer,
  p_actor uuid
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  milestone public.streak_milestones%ROWTYPE;
  award_id uuid;
  account public.point_accounts%ROWTYPE;
BEGIN
  FOR milestone IN
    SELECT * FROM public.streak_milestones WHERE is_active AND days <= p_run_length ORDER BY days
  LOOP
    award_id := NULL;
    INSERT INTO public.streak_awards(user_id, milestone_id, run_started_at, awarded_points)
    VALUES (p_user_id, milestone.id, p_run_start, milestone.bonus_points)
    ON CONFLICT DO NOTHING RETURNING id INTO award_id;

    IF award_id IS NOT NULL THEN
      UPDATE public.point_accounts SET
        balance = balance + milestone.bonus_points,
        lifetime_earned = lifetime_earned + milestone.bonus_points,
        updated_at = now()
      WHERE user_id = p_user_id RETURNING * INTO account;

      INSERT INTO public.point_transactions(
        user_id, amount, balance_after, transaction_type, affects_lifetime,
        streak_award_id, reason, created_by
      ) VALUES (
        p_user_id, milestone.bonus_points, account.balance, 'streak_bonus', true,
        award_id, milestone.days || '-day streak bonus', p_actor
      );
    END IF;
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.award_quest_submission(p_submission_id uuid, p_reviewer uuid DEFAULT auth.uid())
RETURNS public.quest_submissions
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  submission public.quest_submissions%ROWTYPE;
  quest public.daily_quests%ROWTYPE;
  account public.point_accounts%ROWTYPE;
  active_date date;
  previous_date date;
  latest_date date;
  current_run_start date;
  current_run_length integer := 0;
  latest_run_length integer := 0;
  longest integer := 0;
  manila_today date := (now() AT TIME ZONE 'Asia/Manila')::date;
BEGIN
  SELECT * INTO submission FROM public.quest_submissions WHERE id = p_submission_id FOR UPDATE;
  IF submission.id IS NULL THEN RAISE EXCEPTION 'Submission not found'; END IF;
  SELECT * INTO quest FROM public.daily_quests WHERE id = submission.quest_id;
  IF quest.id IS NULL THEN RAISE EXCEPTION 'Quest not found'; END IF;
  IF submission.status = 'accepted' AND submission.points_awarded > 0 THEN RETURN submission; END IF;

  INSERT INTO public.point_accounts(user_id) VALUES (submission.user_id) ON CONFLICT DO NOTHING;
  SELECT * INTO account FROM public.point_accounts WHERE user_id = submission.user_id FOR UPDATE;

  UPDATE public.quest_submissions SET
    status = 'accepted', rejection_reason = NULL, points_awarded = quest.points,
    reviewed_by = p_reviewer, reviewed_at = now(), updated_at = now()
  WHERE id = submission.id RETURNING * INTO submission;

  UPDATE public.point_accounts SET
    balance = balance + quest.points,
    lifetime_earned = lifetime_earned + quest.points,
    updated_at = now()
  WHERE user_id = submission.user_id RETURNING * INTO account;

  INSERT INTO public.point_transactions(
    user_id, amount, balance_after, transaction_type, affects_lifetime,
    quest_submission_id, reason, created_by
  ) VALUES (
    submission.user_id, quest.points, account.balance, 'quest_award', true,
    submission.id, quest.title, p_reviewer
  ) ON CONFLICT DO NOTHING;

  FOR active_date IN
    SELECT DISTINCT occurrence_date FROM public.quest_submissions
    WHERE user_id = submission.user_id AND status = 'accepted'
    ORDER BY occurrence_date
  LOOP
    IF previous_date IS NULL OR active_date <> previous_date + 1 THEN
      IF previous_date IS NOT NULL THEN
        PERFORM public.apply_streak_milestones(submission.user_id, current_run_start, current_run_length, p_reviewer);
      END IF;
      current_run_start := active_date;
      current_run_length := 1;
    ELSE
      current_run_length := current_run_length + 1;
    END IF;
    longest := GREATEST(longest, current_run_length);
    previous_date := active_date;
    latest_date := active_date;
    latest_run_length := current_run_length;
  END LOOP;

  IF latest_date IS NOT NULL THEN
    PERFORM public.apply_streak_milestones(submission.user_id, current_run_start, latest_run_length, p_reviewer);
  END IF;

  INSERT INTO public.member_streaks(
    user_id, current_streak, longest_streak, last_active_date, current_run_started_at, updated_at
  ) VALUES (
    submission.user_id,
    CASE WHEN latest_date >= manila_today - 1 THEN latest_run_length ELSE 0 END,
    longest,
    latest_date,
    CASE WHEN latest_date >= manila_today - 1 THEN current_run_start ELSE NULL END,
    now()
  ) ON CONFLICT (user_id) DO UPDATE SET
    current_streak = EXCLUDED.current_streak,
    longest_streak = GREATEST(public.member_streaks.longest_streak, EXCLUDED.longest_streak),
    last_active_date = EXCLUDED.last_active_date,
    current_run_started_at = EXCLUDED.current_run_started_at,
    updated_at = now();

  RETURN submission;
END;
$$;

DROP FUNCTION IF EXISTS public.request_reward_redemption(uuid, uuid, text);
CREATE OR REPLACE FUNCTION public.request_reward_redemption(
  p_reward_id uuid,
  p_user_id uuid,
  p_member_note text,
  p_request_key uuid
) RETURNS public.reward_redemptions
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  reward public.quest_rewards%ROWTYPE;
  account public.point_accounts%ROWTYPE;
  redemption public.reward_redemptions%ROWTYPE;
BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::text || ':' || p_request_key::text, 0));

  SELECT * INTO redemption FROM public.reward_redemptions
  WHERE user_id = p_user_id AND request_key = p_request_key;
  IF redemption.id IS NOT NULL THEN
    IF redemption.reward_id <> p_reward_id THEN
      RAISE EXCEPTION 'Request key was already used for another reward';
    END IF;
    RETURN redemption;
  END IF;

  SELECT * INTO reward FROM public.quest_rewards WHERE id = p_reward_id FOR UPDATE;
  IF reward.id IS NULL OR reward.status <> 'published' THEN RAISE EXCEPTION 'Reward is unavailable'; END IF;
  IF reward.stock_quantity IS NOT NULL AND reward.stock_quantity <= 0 THEN RAISE EXCEPTION 'Reward is out of stock'; END IF;

  INSERT INTO public.point_accounts(user_id) VALUES (p_user_id) ON CONFLICT DO NOTHING;
  SELECT * INTO account FROM public.point_accounts WHERE user_id = p_user_id FOR UPDATE;
  IF account.balance < reward.point_cost THEN RAISE EXCEPTION 'Insufficient points'; END IF;

  UPDATE public.point_accounts SET balance = balance - reward.point_cost, updated_at = now()
  WHERE user_id = p_user_id RETURNING * INTO account;
  IF reward.stock_quantity IS NOT NULL THEN
    UPDATE public.quest_rewards SET stock_quantity = stock_quantity - 1, updated_at = now() WHERE id = reward.id;
  END IF;

  INSERT INTO public.reward_redemptions(reward_id, user_id, point_cost, member_note, request_key)
  VALUES (reward.id, p_user_id, reward.point_cost, NULLIF(trim(p_member_note), ''), p_request_key)
  RETURNING * INTO redemption;

  INSERT INTO public.point_transactions(user_id, amount, balance_after, transaction_type, redemption_id, reason)
  VALUES (p_user_id, -reward.point_cost, account.balance, 'redemption_reserve', redemption.id, reward.title);
  RETURN redemption;
END;
$$;

CREATE OR REPLACE FUNCTION public.process_reward_redemption(
  p_redemption_id uuid,
  p_status text,
  p_actor uuid,
  p_note text DEFAULT NULL
) RETURNS public.reward_redemptions
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE redemption public.reward_redemptions%ROWTYPE;
BEGIN
  IF auth.role() <> 'service_role' OR NOT public.quest_is_admin(p_actor) THEN
    RAISE EXCEPTION 'Admin access required';
  END IF;
  IF p_status NOT IN ('approved', 'fulfilled') THEN RAISE EXCEPTION 'Invalid status transition'; END IF;
  SELECT * INTO redemption FROM public.reward_redemptions WHERE id = p_redemption_id FOR UPDATE;
  IF redemption.id IS NULL THEN RAISE EXCEPTION 'Redemption not found'; END IF;
  IF (p_status = 'approved' AND redemption.status <> 'pending')
    OR (p_status = 'fulfilled' AND redemption.status <> 'approved')
  THEN RAISE EXCEPTION 'Invalid status transition'; END IF;

  UPDATE public.reward_redemptions SET
    status = p_status,
    admin_note = COALESCE(NULLIF(trim(p_note), ''), admin_note),
    processed_by = p_actor,
    processed_at = now(),
    updated_at = now()
  WHERE id = p_redemption_id RETURNING * INTO redemption;
  RETURN redemption;
END;
$$;

CREATE OR REPLACE FUNCTION public.quest_leaderboard(p_period text, p_limit integer DEFAULT 100)
RETURNS TABLE(user_id uuid, score bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE period_start timestamptz;
BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
  IF p_period NOT IN ('weekly', 'monthly', 'all') THEN RAISE EXCEPTION 'Invalid period'; END IF;
  p_limit := LEAST(GREATEST(p_limit, 1), 500);

  IF p_period = 'weekly' THEN
    period_start := date_trunc('week', now() AT TIME ZONE 'Asia/Manila') AT TIME ZONE 'Asia/Manila';
  ELSIF p_period = 'monthly' THEN
    period_start := date_trunc('month', now() AT TIME ZONE 'Asia/Manila') AT TIME ZONE 'Asia/Manila';
  END IF;

  IF p_period = 'all' THEN
    RETURN QUERY SELECT account.user_id, account.lifetime_earned::bigint
    FROM public.point_accounts account
    WHERE account.lifetime_earned > 0
    ORDER BY account.lifetime_earned DESC, account.user_id
    LIMIT p_limit;
  ELSE
    RETURN QUERY SELECT transaction.user_id, SUM(transaction.amount)::bigint
    FROM public.point_transactions transaction
    WHERE transaction.user_id IS NOT NULL
      AND transaction.affects_lifetime
      AND transaction.amount > 0
      AND transaction.created_at >= period_start
    GROUP BY transaction.user_id
    ORDER BY SUM(transaction.amount) DESC, transaction.user_id
    LIMIT p_limit;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.consume_quest_rate_limit(
  p_subject_key text,
  p_action_name text,
  p_limit integer,
  p_window_seconds integer
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE current_count integer;
BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
  IF p_limit < 1 OR p_window_seconds < 1 THEN RAISE EXCEPTION 'Invalid rate limit'; END IF;

  INSERT INTO public.quest_action_limits(subject_key, action_name, window_started_at, request_count)
  VALUES (p_subject_key, p_action_name, now(), 1)
  ON CONFLICT (subject_key, action_name) DO UPDATE SET
    window_started_at = CASE
      WHEN public.quest_action_limits.window_started_at <= now() - make_interval(secs => p_window_seconds) THEN now()
      ELSE public.quest_action_limits.window_started_at
    END,
    request_count = CASE
      WHEN public.quest_action_limits.window_started_at <= now() - make_interval(secs => p_window_seconds) THEN 1
      ELSE public.quest_action_limits.request_count + 1
    END
  RETURNING request_count INTO current_count;

  RETURN current_count <= p_limit;
END;
$$;

REVOKE ALL ON FUNCTION public.request_reward_redemption(uuid, uuid, text, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.refund_reward_redemption(uuid, text, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.process_reward_redemption(uuid, text, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.quest_leaderboard(text, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.apply_streak_milestones(uuid, date, integer, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.consume_quest_rate_limit(text, text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.request_reward_redemption(uuid, uuid, text, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.refund_reward_redemption(uuid, text, uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.process_reward_redemption(uuid, text, uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.quest_leaderboard(text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.apply_streak_milestones(uuid, date, integer, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.consume_quest_rate_limit(text, text, integer, integer) TO service_role;
