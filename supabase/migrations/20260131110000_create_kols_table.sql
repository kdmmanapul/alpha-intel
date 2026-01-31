-- Create kols table for KOL/Partner management
CREATE TABLE kols (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  mexc_referral_link TEXT,
  referral_code TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_kols_referral_code ON kols(referral_code);
CREATE INDEX idx_kols_status ON kols(status);
CREATE INDEX idx_kols_name ON kols(name);

-- Enable RLS
ALTER TABLE kols ENABLE ROW LEVEL SECURITY;

-- ONLY super_admins can manage KOLs (exclusive access)
CREATE POLICY "Super admins can manage kols"
  ON kols FOR ALL
  USING (is_super_admin());

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_kols_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER kols_updated_at
  BEFORE UPDATE ON kols
  FOR EACH ROW
  EXECUTE FUNCTION update_kols_updated_at();
