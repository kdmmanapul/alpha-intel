ALTER TABLE articles
ADD COLUMN is_trending BOOLEAN NOT NULL DEFAULT false;

COMMENT ON COLUMN articles.is_trending IS 'Marks article for display in Top Trending section';
