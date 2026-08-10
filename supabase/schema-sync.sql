-- =============================================================================
-- Alpha Intel — schema sync (idempotent)
-- =============================================================================
-- ONE file you can paste into the Supabase SQL editor and run any time to bring
-- a database up to date. Every statement is safe to run repeatedly: it only
-- creates what is missing and never errors on things that already exist.
--
-- HOW TO USE
--   1. Supabase dashboard -> SQL Editor -> New query
--   2. Paste this whole file, Run.
--   3. Re-run after any deploy; it is a no-op if nothing changed.
--
-- HOW TO MAINTAIN
--   When a new schema change is needed, add it at the BOTTOM under a new dated
--   section, written idempotently (IF NOT EXISTS / DROP ... IF EXISTS + CREATE).
--   Keep the authoritative per-change files in supabase/migrations/ too.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- Shared helpers (safe to redefine)
-- -----------------------------------------------------------------------------

-- updated_at touch trigger used by several tables
CREATE OR REPLACE FUNCTION public.update_trades_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Admin check used by live_events (and giveaways) policies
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

-- =============================================================================
-- 2026-07  Trades: open positions + free-form leverage
-- =============================================================================

-- Open trades: PnL-related columns are NULL until the trade is closed.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables
             WHERE table_schema = 'public' AND table_name = 'trades') THEN
    ALTER TABLE public.trades ALTER COLUMN amount_cost_margin DROP NOT NULL;
    ALTER TABLE public.trades ALTER COLUMN entry_price       DROP NOT NULL;
    ALTER TABLE public.trades ALTER COLUMN exit_price        DROP NOT NULL;
    ALTER TABLE public.trades ALTER COLUMN percentage        DROP NOT NULL;
    ALTER TABLE public.trades ALTER COLUMN position_notional DROP NOT NULL;
    ALTER TABLE public.trades ALTER COLUMN total_pnl         DROP NOT NULL;
  END IF;
END $$;

-- Leverage is a free-form input; keep a sane ceiling (matches LEVERAGE_MAX).
ALTER TABLE public.trades DROP CONSTRAINT IF EXISTS trades_leverage_check;
ALTER TABLE public.trades
  ADD CONSTRAINT trades_leverage_check CHECK (leverage >= 1 AND leverage <= 10000);

-- =============================================================================
-- 2026-07  Basic Mode journal (spreadsheet-style)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.basic_trades (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'WAITING'
    CHECK (status IN ('WIN', 'LOSS', 'WAITING', 'BREAKEVEN')),
  rr DECIMAL(10, 2),
  notes TEXT NOT NULL DEFAULT '',
  direction TEXT NOT NULL DEFAULT ''
    CHECK (direction IN ('', 'LONG', 'SHORT')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_basic_trades_user_id
  ON public.basic_trades(user_id, sort_order);

CREATE TABLE IF NOT EXISTS public.basic_journal_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  capital DECIMAL(20, 2) NOT NULL DEFAULT 0,
  loss_per_trade TEXT NOT NULL DEFAULT '',
  sl_hit_per_day TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.basic_trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.basic_journal_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own basic trades" ON public.basic_trades;
CREATE POLICY "Users manage own basic trades" ON public.basic_trades
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own basic journal settings" ON public.basic_journal_settings;
CREATE POLICY "Users manage own basic journal settings" ON public.basic_journal_settings
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS basic_trades_updated_at ON public.basic_trades;
CREATE TRIGGER basic_trades_updated_at
  BEFORE UPDATE ON public.basic_trades
  FOR EACH ROW EXECUTE FUNCTION public.update_trades_updated_at();

DROP TRIGGER IF EXISTS basic_journal_settings_updated_at ON public.basic_journal_settings;
CREATE TRIGGER basic_journal_settings_updated_at
  BEFORE UPDATE ON public.basic_journal_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_trades_updated_at();

-- =============================================================================
-- 2026-07  Upcoming live events
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.live_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  event_url TEXT NOT NULL DEFAULT '',
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT live_events_window CHECK (ends_at IS NULL OR ends_at >= starts_at)
);

CREATE INDEX IF NOT EXISTS idx_live_events_starts_at
  ON public.live_events(starts_at);

ALTER TABLE public.live_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view live events" ON public.live_events;
CREATE POLICY "Anyone can view live events" ON public.live_events
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins manage live events" ON public.live_events;
CREATE POLICY "Admins manage live events" ON public.live_events
  FOR ALL USING (public.giveaway_is_admin())
  WITH CHECK (public.giveaway_is_admin());

DROP TRIGGER IF EXISTS live_events_updated_at ON public.live_events;
CREATE TRIGGER live_events_updated_at
  BEFORE UPDATE ON public.live_events
  FOR EACH ROW EXECUTE FUNCTION public.update_trades_updated_at();

-- =============================================================================
-- 2026-07  Daily quests: automated verification
-- =============================================================================
-- Adds proof_mode = 'auto_check' plus the rule config column. Guarded so it is
-- a no-op when the daily_quests table is not present yet.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables
             WHERE table_schema = 'public' AND table_name = 'daily_quests') THEN
    ALTER TABLE public.daily_quests DROP CONSTRAINT IF EXISTS daily_quests_proof_mode_check;
    ALTER TABLE public.daily_quests
      ADD CONSTRAINT daily_quests_proof_mode_check
      CHECK (proof_mode IN ('instant', 'manual_review', 'auto_check'));
    ALTER TABLE public.daily_quests
      ADD COLUMN IF NOT EXISTS auto_check_config jsonb NOT NULL DEFAULT '{}'::jsonb;
  END IF;
END $$;

-- =============================================================================
-- 2026-07  Daily quests: categories/icons + limited-supply caps
-- =============================================================================
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables
             WHERE table_schema = 'public' AND table_name = 'daily_quests') THEN
    ALTER TABLE public.daily_quests
      ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS icon text NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS max_completions integer;
    ALTER TABLE public.daily_quests DROP CONSTRAINT IF EXISTS daily_quests_max_completions_check;
    ALTER TABLE public.daily_quests
      ADD CONSTRAINT daily_quests_max_completions_check
      CHECK (max_completions IS NULL OR max_completions > 0);
  END IF;
END $$;

-- =============================================================================
-- Add new dated sections below this line.
-- =============================================================================
