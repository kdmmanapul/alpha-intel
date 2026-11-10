-- Journal v2: open trades, Basic Mode journal, upcoming live events

-- 1) Open trades: a trade saved without an exit price is "open".
--    PnL columns stay NULL until the trade is closed.
ALTER TABLE trades ALTER COLUMN total_pnl DROP NOT NULL;

-- 2) Basic Mode journal (spreadsheet-style, mirrors the Google Sheets template)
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

CREATE POLICY "Users manage own basic trades" ON public.basic_trades
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own basic journal settings" ON public.basic_journal_settings
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER basic_trades_updated_at
  BEFORE UPDATE ON public.basic_trades
  FOR EACH ROW
  EXECUTE FUNCTION update_trades_updated_at();

CREATE TRIGGER basic_journal_settings_updated_at
  BEFORE UPDATE ON public.basic_journal_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_trades_updated_at();

-- 3) Upcoming scheduled live events (admin curated, visible to everyone)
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

CREATE POLICY "Anyone can view live events" ON public.live_events
  FOR SELECT USING (true);

CREATE POLICY "Admins manage live events" ON public.live_events
  FOR ALL USING (public.giveaway_is_admin())
  WITH CHECK (public.giveaway_is_admin());

CREATE TRIGGER live_events_updated_at
  BEFORE UPDATE ON public.live_events
  FOR EACH ROW
  EXECUTE FUNCTION update_trades_updated_at();
