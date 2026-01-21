ALTER TABLE articles
ADD COLUMN is_featured BOOLEAN NOT NULL DEFAULT false;

COMMENT ON COLUMN articles.is_featured IS 'Marks article for display in featured sections and modal';
