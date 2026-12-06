CREATE INDEX IF NOT EXISTS questions_verified_exam_idx ON questions(exam_id,number,id)
WHERE CASE WHEN json_valid(metadata) THEN metadata ->> '$.transcription.status' END
    = 'verified';

CREATE INDEX IF NOT EXISTS essay_prompts_verified_year_idx ON essay_prompts(year DESC,slug)
WHERE CASE WHEN json_valid(metadata) THEN metadata ->> '$.transcription.status' END
    = 'verified';

CREATE VIEW atlas_verified_question AS
SELECT id,exam_id,subject_id,kind,difficulty FROM questions
WHERE CASE WHEN json_valid(metadata) THEN metadata ->> '$.transcription.status' END
    = 'verified';
