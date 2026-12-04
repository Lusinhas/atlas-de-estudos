ALTER TABLE essay_prompts ADD COLUMN metadata text DEFAULT '{}' NOT NULL;
--> statement-breakpoint
CREATE INDEX essay_prompts_verified_year_idx ON essay_prompts (year DESC, slug)
WHERE CASE WHEN json_valid(metadata)
  THEN json_extract(metadata, '$.transcription.status') END = 'verified';
--> statement-breakpoint
CREATE INDEX questions_verified_exam_idx ON questions (exam_id, number, id)
WHERE CASE WHEN json_valid(metadata)
  THEN json_extract(metadata, '$.transcription.status') END = 'verified';
--> statement-breakpoint
CREATE VIEW student_questions AS
SELECT q.rowid AS rowid, q.*
FROM questions q
WHERE CASE WHEN json_valid(q.metadata)
  THEN json_extract(q.metadata, '$.transcription.status') END = 'verified';
--> statement-breakpoint
CREATE VIEW student_essay_prompts AS
SELECT p.rowid AS rowid, p.*
FROM essay_prompts p
WHERE CASE WHEN json_valid(p.metadata)
  THEN json_extract(p.metadata, '$.transcription.status') END = 'verified';
