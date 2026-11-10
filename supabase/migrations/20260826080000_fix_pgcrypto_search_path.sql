-- Fix: functions calling pgcrypto could not see it, so every point transaction failed.
--
-- Supabase installs pgcrypto into the `extensions` schema, not `public`. Two
-- SECURITY-sensitive functions declared `SET search_path = public` and then called
-- digest()/hmac()/gen_random_bytes(), which are unreachable from that search_path:
--
--   * set_point_transaction_user_hash() — a BEFORE INSERT trigger on
--     point_transactions. Every insert raised "function digest(text, unknown) does
--     not exist", so quest awards, streak bonuses, redemptions and admin adjustments
--     all failed. Confirmed against the dev database, which holds zero
--     point_transactions rows despite the feature having shipped.
--   * draw_giveaway() — raised the same error on gen_random_bytes() before it could
--     seed a draw, so no giveaway could ever be drawn.
--
-- The bug was invisible because the money-path and draw test suites are env-gated and
-- had never been run against a real Postgres. Adding `extensions` to the search_path
-- is the minimal fix; the functions keep an explicit search_path rather than an empty
-- one so the rest of their unqualified references continue to resolve as written.

CREATE OR REPLACE FUNCTION public.set_point_transaction_user_hash()
RETURNS trigger LANGUAGE plpgsql SET search_path = public, extensions AS $$
BEGIN
  IF NEW.user_id IS NOT NULL AND NEW.user_reference_hash IS NULL THEN
    NEW.user_reference_hash := encode(digest(NEW.user_id::text, 'sha256'), 'hex');
  END IF;
  RETURN NEW;
END;
$$;

-- draw_giveaway is replaced wholesale by the Raffle Ticket migration that follows,
-- which declares the corrected search_path. Repairing it here as well keeps this
-- migration independently correct if the two are ever applied separately.
ALTER FUNCTION public.draw_giveaway(uuid, uuid) SET search_path = public, extensions;
