-- Rename twitter_url to x_url and add new social media columns to kol_partners table
ALTER TABLE kol_partners RENAME COLUMN twitter_url TO x_url;

-- Add new social media columns
ALTER TABLE kol_partners ADD COLUMN IF NOT EXISTS tiktok_url TEXT;
ALTER TABLE kol_partners ADD COLUMN IF NOT EXISTS instagram_url TEXT;
ALTER TABLE kol_partners ADD COLUMN IF NOT EXISTS facebook_url TEXT;

-- Add comments for documentation
COMMENT ON COLUMN kol_partners.x_url IS 'X (formerly Twitter) profile URL';
COMMENT ON COLUMN kol_partners.tiktok_url IS 'TikTok profile URL';
COMMENT ON COLUMN kol_partners.instagram_url IS 'Instagram profile URL';
COMMENT ON COLUMN kol_partners.facebook_url IS 'Facebook profile URL';
