-- Create trades table
CREATE TABLE IF NOT EXISTS trades (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason_for_entry TEXT NOT NULL,
  token VARCHAR(20) NOT NULL,
  time_of_trade TIMESTAMPTZ NOT NULL,
  amount_cost_margin DECIMAL(20, 8) NOT NULL,
  type_of_trade VARCHAR(10) NOT NULL CHECK (type_of_trade IN ('Long', 'Short')),
  entry_price DECIMAL(20, 8) NOT NULL,
  exit_price DECIMAL(20, 8) NOT NULL,
  leverage INTEGER NOT NULL CHECK (leverage >= 1 AND leverage <= 200),
  start_money DECIMAL(20, 8) NOT NULL,
  caller VARCHAR(100) NOT NULL DEFAULT '',
  percentage DECIMAL(10, 4) NOT NULL,
  position_notional DECIMAL(20, 8) NOT NULL,
  total_pnl DECIMAL(20, 8) NOT NULL,
  end_money DECIMAL(20, 8) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for common queries
CREATE INDEX idx_trades_user_id ON trades(user_id);
CREATE INDEX idx_trades_time_of_trade ON trades(time_of_trade DESC);
CREATE INDEX idx_trades_token ON trades(token);
CREATE INDEX idx_trades_caller ON trades(caller);
CREATE INDEX idx_trades_type_of_trade ON trades(type_of_trade);

-- Enable RLS
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;

-- Users can only see their own trades
CREATE POLICY "Users can view own trades"
  ON trades FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own trades
CREATE POLICY "Users can insert own trades"
  ON trades FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own trades
CREATE POLICY "Users can update own trades"
  ON trades FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own trades
CREATE POLICY "Users can delete own trades"
  ON trades FOR DELETE
  USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_trades_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER trades_updated_at
  BEFORE UPDATE ON trades
  FOR EACH ROW
  EXECUTE FUNCTION update_trades_updated_at();
