CREATE INDEX IF NOT EXISTS questions_chronology_idx
  ON questions (created_at DESC, id ASC);
