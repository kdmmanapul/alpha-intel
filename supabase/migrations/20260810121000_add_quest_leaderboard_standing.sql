-- True leaderboard standing for one member, computed with the same scoring
-- and ordering rules as quest_leaderboard so a member's rank matches their
-- position in the displayed list — including members far outside the
-- display cap, whose rank the capped list query cannot see.
CREATE OR REPLACE FUNCTION public.quest_leaderboard_standing(p_period text, p_user_id uuid)
RETURNS TABLE(rank bigint, score bigint)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE period_start timestamptz;
BEGIN
  IF auth.role() <> 'service_role' THEN RAISE EXCEPTION 'Service role required'; END IF;
  IF p_period NOT IN ('weekly', 'monthly', 'all') THEN RAISE EXCEPTION 'Invalid period'; END IF;

  IF p_period = 'weekly' THEN
    period_start := date_trunc('week', now() AT TIME ZONE 'Asia/Manila') AT TIME ZONE 'Asia/Manila';
  ELSIF p_period = 'monthly' THEN
    period_start := date_trunc('month', now() AT TIME ZONE 'Asia/Manila') AT TIME ZONE 'Asia/Manila';
  END IF;

  IF p_period = 'all' THEN
    RETURN QUERY SELECT ranked.position, ranked.total FROM (
      SELECT account.user_id AS uid,
             account.lifetime_earned::bigint AS total,
             ROW_NUMBER() OVER (
               ORDER BY account.lifetime_earned DESC, account.user_id
             ) AS position
      FROM public.point_accounts account
      WHERE account.lifetime_earned > 0
    ) ranked WHERE ranked.uid = p_user_id;
  ELSE
    RETURN QUERY SELECT ranked.position, ranked.total FROM (
      SELECT transaction.user_id AS uid,
             SUM(transaction.amount)::bigint AS total,
             ROW_NUMBER() OVER (
               ORDER BY SUM(transaction.amount) DESC, transaction.user_id
             ) AS position
      FROM public.point_transactions transaction
      WHERE transaction.user_id IS NOT NULL
        AND transaction.affects_lifetime
        AND transaction.amount > 0
        AND transaction.created_at >= period_start
      GROUP BY transaction.user_id
    ) ranked WHERE ranked.uid = p_user_id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.quest_leaderboard_standing(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.quest_leaderboard_standing(text, uuid) TO service_role;
