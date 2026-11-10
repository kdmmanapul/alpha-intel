CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.quest_is_admin(check_user_id uuid DEFAULT auth.uid())
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = check_user_id AND role IN ('admin', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.quest_is_verified(check_user_id uuid DEFAULT auth.uid())
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = check_user_id
      AND '1393448464884699248' = ANY(COALESCE(discord_roles, ARRAY[]::text[]))
  );
$$;

CREATE TABLE public.daily_quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  instructions text NOT NULL DEFAULT '',
  action_url text,
  points integer NOT NULL CHECK (points > 0 AND points <= 100000),
  quest_type text NOT NULL CHECK (quest_type IN ('daily', 'one_time')),
  eligibility text NOT NULL DEFAULT 'verified_discord' CHECK (eligibility IN ('signed_in', 'verified_discord')),
  proof_mode text NOT NULL DEFAULT 'manual_review' CHECK (proof_mode IN ('instant', 'manual_review')),
  proof_type text CHECK (proof_type IN ('text', 'url')),
  proof_label text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (proof_mode = 'instant' OR (proof_type IS NOT NULL AND length(trim(COALESCE(proof_label, ''))) > 0)),
  CHECK (quest_type = 'daily' OR (starts_at IS NOT NULL AND ends_at IS NOT NULL AND ends_at > starts_at))
);

CREATE TABLE public.quest_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_id uuid NOT NULL REFERENCES public.daily_quests(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  occurrence_date date NOT NULL,
  proof_text text,
  status text NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'accepted', 'rejected')),
  rejection_reason text,
  points_awarded integer NOT NULL DEFAULT 0 CHECK (points_awarded >= 0),
  submitted_at timestamptz NOT NULL DEFAULT now(),
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (quest_id, user_id, occurrence_date)
);

CREATE TABLE public.point_accounts (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  balance integer NOT NULL DEFAULT 0 CHECK (balance >= 0),
  lifetime_earned integer NOT NULL DEFAULT 0 CHECK (lifetime_earned >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.point_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount integer NOT NULL CHECK (amount <> 0),
  balance_after integer NOT NULL CHECK (balance_after >= 0),
  transaction_type text NOT NULL CHECK (transaction_type IN ('quest_award', 'streak_bonus', 'redemption_reserve', 'redemption_refund', 'admin_adjustment')),
  affects_lifetime boolean NOT NULL DEFAULT false,
  quest_submission_id uuid REFERENCES public.quest_submissions(id),
  streak_award_id uuid,
  redemption_id uuid,
  reason text NOT NULL DEFAULT '',
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE UNIQUE INDEX point_transactions_submission_unique
  ON public.point_transactions(quest_submission_id)
  WHERE transaction_type = 'quest_award';

CREATE TABLE public.member_streaks (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak integer NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak integer NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  last_active_date date,
  current_run_started_at date,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.streak_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  days integer NOT NULL UNIQUE CHECK (days > 1 AND days <= 3650),
  bonus_points integer NOT NULL CHECK (bonus_points > 0),
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.streak_awards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  milestone_id uuid NOT NULL REFERENCES public.streak_milestones(id),
  run_started_at date NOT NULL,
  awarded_points integer NOT NULL CHECK (awarded_points > 0),
  awarded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, milestone_id, run_started_at)
);

ALTER TABLE public.point_transactions
  ADD CONSTRAINT point_transactions_streak_award_fkey
  FOREIGN KEY (streak_award_id) REFERENCES public.streak_awards(id);

CREATE TABLE public.quest_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_url text,
  point_cost integer NOT NULL CHECK (point_cost > 0),
  stock_quantity integer CHECK (stock_quantity IS NULL OR stock_quantity >= 0),
  fulfillment_instructions text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  sort_order integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.reward_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reward_id uuid NOT NULL REFERENCES public.quest_rewards(id),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  point_cost integer NOT NULL CHECK (point_cost > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'fulfilled', 'rejected', 'cancelled')),
  member_note text,
  admin_note text,
  requested_at timestamptz NOT NULL DEFAULT now(),
  processed_by uuid REFERENCES auth.users(id),
  processed_at timestamptz,
  refunded_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.point_transactions
  ADD CONSTRAINT point_transactions_redemption_fkey
  FOREIGN KEY (redemption_id) REFERENCES public.reward_redemptions(id);

CREATE INDEX quest_submissions_review_idx ON public.quest_submissions(status, submitted_at);
CREATE INDEX quest_submissions_user_idx ON public.quest_submissions(user_id, occurrence_date DESC);
CREATE INDEX point_transactions_user_idx ON public.point_transactions(user_id, created_at DESC);
CREATE INDEX reward_redemptions_status_idx ON public.reward_redemptions(status, requested_at);

ALTER TABLE public.daily_quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quest_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.point_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.point_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streak_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streak_awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quest_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads published quests" ON public.daily_quests FOR SELECT
USING (status = 'published' OR public.quest_is_admin());
CREATE POLICY "Admins manage quests" ON public.daily_quests FOR ALL
USING (public.quest_is_admin()) WITH CHECK (public.quest_is_admin());

CREATE POLICY "Members read own quest submissions" ON public.quest_submissions FOR SELECT
USING (user_id = auth.uid() OR public.quest_is_admin());
CREATE POLICY "Members create quest submissions" ON public.quest_submissions FOR INSERT
WITH CHECK (user_id = auth.uid());
CREATE POLICY "Members update own quest submissions" ON public.quest_submissions FOR UPDATE
USING (user_id = auth.uid() OR public.quest_is_admin())
WITH CHECK (user_id = auth.uid() OR public.quest_is_admin());

CREATE POLICY "Members read own point account" ON public.point_accounts FOR SELECT
USING (user_id = auth.uid() OR public.quest_is_admin());
CREATE POLICY "Members read own point transactions" ON public.point_transactions FOR SELECT
USING (user_id = auth.uid() OR public.quest_is_admin());
CREATE POLICY "Members read own streak" ON public.member_streaks FOR SELECT
USING (user_id = auth.uid() OR public.quest_is_admin());
CREATE POLICY "Public reads active streak milestones" ON public.streak_milestones FOR SELECT
USING (is_active OR public.quest_is_admin());
CREATE POLICY "Admins manage streak milestones" ON public.streak_milestones FOR ALL
USING (public.quest_is_admin()) WITH CHECK (public.quest_is_admin());
CREATE POLICY "Members read own streak awards" ON public.streak_awards FOR SELECT
USING (user_id = auth.uid() OR public.quest_is_admin());

CREATE POLICY "Public reads published rewards" ON public.quest_rewards FOR SELECT
USING (status = 'published' OR public.quest_is_admin());
CREATE POLICY "Admins manage rewards" ON public.quest_rewards FOR ALL
USING (public.quest_is_admin()) WITH CHECK (public.quest_is_admin());
CREATE POLICY "Members read own redemptions" ON public.reward_redemptions FOR SELECT
USING (user_id = auth.uid() OR public.quest_is_admin());

CREATE OR REPLACE FUNCTION public.award_quest_submission(p_submission_id uuid, p_reviewer uuid DEFAULT auth.uid())
RETURNS public.quest_submissions
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  submission public.quest_submissions%ROWTYPE;
  quest public.daily_quests%ROWTYPE;
  account public.point_accounts%ROWTYPE;
  active_dates date[];
  run_start date;
  run_length integer := 0;
  longest integer := 0;
  cursor_date date;
  previous_date date;
  milestone public.streak_milestones%ROWTYPE;
  award_id uuid;
BEGIN
  SELECT * INTO submission FROM public.quest_submissions WHERE id = p_submission_id FOR UPDATE;
  IF submission.id IS NULL THEN RAISE EXCEPTION 'Submission not found'; END IF;
  SELECT * INTO quest FROM public.daily_quests WHERE id = submission.quest_id;

  IF submission.status = 'accepted' AND submission.points_awarded > 0 THEN RETURN submission; END IF;

  INSERT INTO public.point_accounts(user_id) VALUES (submission.user_id)
  ON CONFLICT (user_id) DO NOTHING;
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

  INSERT INTO public.point_transactions(user_id, amount, balance_after, transaction_type, affects_lifetime, quest_submission_id, reason, created_by)
  VALUES (submission.user_id, quest.points, account.balance, 'quest_award', true, submission.id, quest.title, p_reviewer)
  ON CONFLICT DO NOTHING;

  SELECT array_agg(d ORDER BY d) INTO active_dates FROM (
    SELECT DISTINCT occurrence_date AS d FROM public.quest_submissions
    WHERE user_id = submission.user_id AND status = 'accepted'
  ) dates;

  IF active_dates IS NOT NULL THEN
    FOREACH cursor_date IN ARRAY active_dates LOOP
      IF previous_date IS NULL OR cursor_date <> previous_date + 1 THEN
        run_start := cursor_date; run_length := 1;
      ELSE
        run_length := run_length + 1;
      END IF;
      longest := GREATEST(longest, run_length);
      previous_date := cursor_date;
    END LOOP;

    INSERT INTO public.member_streaks(user_id, current_streak, longest_streak, last_active_date, current_run_started_at, updated_at)
    VALUES (submission.user_id, run_length, longest, previous_date, run_start, now())
    ON CONFLICT (user_id) DO UPDATE SET
      current_streak = EXCLUDED.current_streak,
      longest_streak = GREATEST(public.member_streaks.longest_streak, EXCLUDED.longest_streak),
      last_active_date = EXCLUDED.last_active_date,
      current_run_started_at = EXCLUDED.current_run_started_at,
      updated_at = now();

    FOR milestone IN SELECT * FROM public.streak_milestones WHERE is_active AND days <= run_length ORDER BY days LOOP
      INSERT INTO public.streak_awards(user_id, milestone_id, run_started_at, awarded_points)
      VALUES (submission.user_id, milestone.id, run_start, milestone.bonus_points)
      ON CONFLICT DO NOTHING RETURNING id INTO award_id;
      IF award_id IS NOT NULL THEN
        UPDATE public.point_accounts SET
          balance = balance + milestone.bonus_points,
          lifetime_earned = lifetime_earned + milestone.bonus_points,
          updated_at = now()
        WHERE user_id = submission.user_id RETURNING * INTO account;
        INSERT INTO public.point_transactions(user_id, amount, balance_after, transaction_type, affects_lifetime, streak_award_id, reason, created_by)
        VALUES (submission.user_id, milestone.bonus_points, account.balance, 'streak_bonus', true, award_id, milestone.days || '-day streak bonus', p_reviewer);
        award_id := NULL;
      END IF;
    END LOOP;
  END IF;
  RETURN submission;
END;
$$;

CREATE OR REPLACE FUNCTION public.adjust_member_points(p_user_id uuid, p_amount integer, p_reason text, p_actor uuid DEFAULT auth.uid())
RETURNS public.point_accounts
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE account public.point_accounts%ROWTYPE;
BEGIN
  IF NOT public.quest_is_admin(p_actor) THEN RAISE EXCEPTION 'Admin access required'; END IF;
  IF p_amount = 0 OR length(trim(p_reason)) = 0 THEN RAISE EXCEPTION 'Amount and reason are required'; END IF;
  INSERT INTO public.point_accounts(user_id) VALUES (p_user_id) ON CONFLICT DO NOTHING;
  SELECT * INTO account FROM public.point_accounts WHERE user_id = p_user_id FOR UPDATE;
  IF account.balance + p_amount < 0 THEN RAISE EXCEPTION 'Insufficient member balance'; END IF;
  UPDATE public.point_accounts SET balance = balance + p_amount, updated_at = now()
  WHERE user_id = p_user_id RETURNING * INTO account;
  INSERT INTO public.point_transactions(user_id, amount, balance_after, transaction_type, reason, created_by)
  VALUES (p_user_id, p_amount, account.balance, 'admin_adjustment', p_reason, p_actor);
  RETURN account;
END;
$$;

CREATE OR REPLACE FUNCTION public.request_reward_redemption(p_reward_id uuid, p_user_id uuid, p_member_note text DEFAULT NULL)
RETURNS public.reward_redemptions
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE reward public.quest_rewards%ROWTYPE; account public.point_accounts%ROWTYPE; redemption public.reward_redemptions%ROWTYPE;
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() <> p_user_id AND NOT public.quest_is_admin() THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  SELECT * INTO reward FROM public.quest_rewards WHERE id = p_reward_id FOR UPDATE;
  IF reward.id IS NULL OR reward.status <> 'published' THEN RAISE EXCEPTION 'Reward is unavailable'; END IF;
  IF reward.stock_quantity IS NOT NULL AND reward.stock_quantity <= 0 THEN RAISE EXCEPTION 'Reward is out of stock'; END IF;
  INSERT INTO public.point_accounts(user_id) VALUES (p_user_id) ON CONFLICT DO NOTHING;
  SELECT * INTO account FROM public.point_accounts WHERE user_id = p_user_id FOR UPDATE;
  IF account.balance < reward.point_cost THEN RAISE EXCEPTION 'Insufficient points'; END IF;
  UPDATE public.point_accounts SET balance = balance - reward.point_cost, updated_at = now()
  WHERE user_id = p_user_id RETURNING * INTO account;
  IF reward.stock_quantity IS NOT NULL THEN UPDATE public.quest_rewards SET stock_quantity = stock_quantity - 1, updated_at = now() WHERE id = reward.id; END IF;
  INSERT INTO public.reward_redemptions(reward_id, user_id, point_cost, member_note)
  VALUES (reward.id, p_user_id, reward.point_cost, NULLIF(trim(p_member_note), '')) RETURNING * INTO redemption;
  INSERT INTO public.point_transactions(user_id, amount, balance_after, transaction_type, redemption_id, reason)
  VALUES (p_user_id, -reward.point_cost, account.balance, 'redemption_reserve', redemption.id, reward.title);
  RETURN redemption;
END;
$$;

CREATE OR REPLACE FUNCTION public.refund_reward_redemption(p_redemption_id uuid, p_status text, p_actor uuid DEFAULT auth.uid(), p_note text DEFAULT NULL)
RETURNS public.reward_redemptions
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE redemption public.reward_redemptions%ROWTYPE; reward public.quest_rewards%ROWTYPE; account public.point_accounts%ROWTYPE; actor_id uuid;
BEGIN
  actor_id := CASE WHEN auth.role() = 'service_role' THEN p_actor ELSE auth.uid() END;
  IF p_status NOT IN ('rejected', 'cancelled') THEN RAISE EXCEPTION 'Invalid refund status'; END IF;
  SELECT * INTO redemption FROM public.reward_redemptions WHERE id = p_redemption_id FOR UPDATE;
  IF redemption.id IS NULL THEN RAISE EXCEPTION 'Redemption not found'; END IF;
  IF p_status = 'cancelled' AND redemption.user_id <> actor_id AND NOT public.quest_is_admin(actor_id) THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  IF p_status = 'rejected' AND NOT public.quest_is_admin(actor_id) THEN RAISE EXCEPTION 'Admin access required'; END IF;
  IF redemption.status <> 'pending' OR redemption.refunded_at IS NOT NULL THEN RAISE EXCEPTION 'Redemption can no longer be refunded'; END IF;
  SELECT * INTO reward FROM public.quest_rewards WHERE id = redemption.reward_id FOR UPDATE;
  SELECT * INTO account FROM public.point_accounts WHERE user_id = redemption.user_id FOR UPDATE;
  UPDATE public.point_accounts SET balance = balance + redemption.point_cost, updated_at = now()
  WHERE user_id = redemption.user_id RETURNING * INTO account;
  IF reward.stock_quantity IS NOT NULL THEN UPDATE public.quest_rewards SET stock_quantity = stock_quantity + 1, updated_at = now() WHERE id = reward.id; END IF;
  UPDATE public.reward_redemptions SET status = p_status, admin_note = COALESCE(NULLIF(trim(p_note), ''), admin_note),
    processed_by = CASE WHEN public.quest_is_admin(actor_id) THEN actor_id ELSE processed_by END,
    processed_at = now(), refunded_at = now(), updated_at = now()
  WHERE id = redemption.id RETURNING * INTO redemption;
  INSERT INTO public.point_transactions(user_id, amount, balance_after, transaction_type, redemption_id, reason, created_by)
  VALUES (redemption.user_id, redemption.point_cost, account.balance, 'redemption_refund', redemption.id, reward.title, actor_id);
  RETURN redemption;
END;
$$;

REVOKE ALL ON FUNCTION public.award_quest_submission(uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.adjust_member_points(uuid, integer, text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.request_reward_redemption(uuid, uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.refund_reward_redemption(uuid, text, uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.award_quest_submission(uuid, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.adjust_member_points(uuid, integer, text, uuid) TO service_role;

REVOKE INSERT, UPDATE, DELETE ON public.quest_submissions FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.point_accounts FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.point_transactions FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.member_streaks FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.streak_awards FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.reward_redemptions FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.prevent_point_transaction_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Point transactions are immutable';
END;
$$;

CREATE TRIGGER point_transactions_immutable
BEFORE UPDATE OR DELETE ON public.point_transactions
FOR EACH ROW EXECUTE FUNCTION public.prevent_point_transaction_mutation();

INSERT INTO public.streak_milestones(days, bonus_points)
VALUES (7, 50), (14, 125), (30, 350)
ON CONFLICT (days) DO NOTHING;
