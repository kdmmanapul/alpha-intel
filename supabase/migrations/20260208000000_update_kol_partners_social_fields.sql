-- Rename twitter_url to x_url and add new social media columns to kol_partners table
CREATE TABLE IF NOT EXISTS kol_partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('kol', 'partner')),
  bio text,
  image_url text,
  twitter_url text,
  telegram_url text,
  youtube_url text,
  discord_url text,
  website_url text,
  follower_count integer,
  is_featured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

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
