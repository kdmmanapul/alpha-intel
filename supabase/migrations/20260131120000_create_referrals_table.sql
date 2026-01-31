-- Create referrals table to track KOL referrals
CREATE TABLE referrals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  kol_id UUID NOT NULL REFERENCES kols(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referral_code_used TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id) -- A user can only be referred once
);

-- Indexes for common queries
CREATE INDEX idx_referrals_kol_id ON referrals(kol_id);
CREATE INDEX idx_referrals_user_id ON referrals(user_id);
CREATE INDEX idx_referrals_created_at ON referrals(created_at DESC);

-- Enable RLS
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

-- ONLY super_admins can manage referrals (exclusive access)
CREATE POLICY "Super admins can manage referrals"
  ON referrals FOR ALL
  USING (is_super_admin());
