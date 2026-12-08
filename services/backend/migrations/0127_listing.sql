CREATE INDEX IF NOT EXISTS atlas_exam_recent
ON exams(year DESC, title, id, institution_id, phase, booklet, kind);

CREATE INDEX IF NOT EXISTS atlas_exam_oldest
ON exams(year, title, id, institution_id, phase, booklet, kind);

CREATE INDEX IF NOT EXISTS atlas_essay_oldest
ON essay_prompts(year, slug, id)
WHERE CASE
    WHEN json_valid(metadata) THEN metadata ->> '$.transcription.status'
END = 'verified';

CREATE INDEX IF NOT EXISTS atlas_model_oldest
ON essay_models(year, slug, id);

CREATE INDEX IF NOT EXISTS atlas_model_board_label
ON essay_models(board, year DESC, slug, id);
