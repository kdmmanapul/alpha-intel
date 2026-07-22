-- Sync the trades leverage constraint with the application's LEVERAGE_MAX.
--
-- Earlier migrations moved this bound around (200 -> 999 -> unbounded), so a
-- database that missed one of them still rejects leverage the app accepts and
-- the insert fails with "violates check constraint trades_leverage_check".
-- Dropping and re-adding makes this safe to run from any prior state.

ALTER TABLE trades DROP CONSTRAINT IF EXISTS trades_leverage_check;

ALTER TABLE trades
  ADD CONSTRAINT trades_leverage_check CHECK (leverage >= 1 AND leverage <= 10000);
