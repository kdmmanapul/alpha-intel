-- Set leverage constraint to minimum 1x (no upper bound)
ALTER TABLE trades DROP CONSTRAINT IF EXISTS trades_leverage_check;

ALTER TABLE trades
  ADD CONSTRAINT trades_leverage_check CHECK (leverage >= 1);
