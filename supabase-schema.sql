-- ============================================================
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================================

-- Analyses table
CREATE TABLE analyses (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  filename     TEXT NOT NULL,
  ats_score    INTEGER,
  overall_score INTEGER,
  result_json  JSONB,
  created_at   TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Row-level security: users can only see their own data
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own analyses"
  ON analyses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own analyses"
  ON analyses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own analyses"
  ON analyses FOR DELETE
  USING (auth.uid() = user_id);

-- Index for fast per-user queries
CREATE INDEX analyses_user_id_idx ON analyses(user_id, created_at DESC);
