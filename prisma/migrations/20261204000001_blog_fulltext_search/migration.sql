-- Add generated tsvector column and GIN index for full-text search on blog_posts
ALTER TABLE "blog_posts"
ADD COLUMN IF NOT EXISTS "search_vector" tsvector
GENERATED ALWAYS AS (
  setweight(to_tsvector('english', coalesce("title", '')), 'A') ||
  setweight(to_tsvector('english', coalesce("excerpt", '')), 'B') ||
  setweight(to_tsvector('english', coalesce("content", '')), 'C')
) STORED;

CREATE INDEX IF NOT EXISTS "blog_posts_search_vector_idx"
ON "blog_posts" USING GIN ("search_vector");
