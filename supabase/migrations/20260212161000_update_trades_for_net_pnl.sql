-- Align trades schema with net PnL model and flexible sizing inputs
ALTER TABLE trades
  ALTER COLUMN amount_cost_margin DROP NOT NULL,
  ALTER COLUMN entry_price DROP NOT NULL,
  ALTER COLUMN exit_price DROP NOT NULL,
  ALTER COLUMN percentage DROP NOT NULL,
  ALTER COLUMN position_notional DROP NOT NULL;

ALTER TABLE trades
  ADD COLUMN IF NOT EXISTS actual_pnl DECIMAL(20, 8),
  ADD COLUMN IF NOT EXISTS trading_fee DECIMAL(20, 8) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS funding_fee DECIMAL(20, 8) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS position_size DECIMAL(20, 8),
  ADD COLUMN IF NOT EXISTS slippage_cost DECIMAL(20, 8) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS other_fees DECIMAL(20, 8) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS partial_close_pnl DECIMAL(20, 8) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS close_quantity DECIMAL(20, 8);

ALTER TABLE trades DROP CONSTRAINT IF EXISTS trades_leverage_check;
ALTER TABLE trades
  ADD CONSTRAINT trades_leverage_check CHECK (leverage >= 1 AND leverage <= 999);
