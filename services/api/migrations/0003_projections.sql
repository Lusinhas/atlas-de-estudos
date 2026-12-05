INSERT INTO export_revision(id, generation, version) VALUES(1, lower(hex(randomblob(16))), 0)
ON CONFLICT(id) DO NOTHING;

INSERT INTO asset_catalog_revision(id, version) VALUES(1, 0)
ON CONFLICT(id) DO NOTHING;

CREATE VIEW IF NOT EXISTS student_questions AS
SELECT rowid AS rowid, questions.*
FROM questions
WHERE CASE WHEN json_valid(metadata)
    THEN metadata ->> '$.transcription.status' END = 'verified';

CREATE VIRTUAL TABLE IF NOT EXISTS questions_fts USING fts5(
    statement_text, code,
    content = 'questions',
    tokenize = 'unicode61 remove_diacritics 2'
);

CREATE TRIGGER IF NOT EXISTS questions_fts_ai AFTER INSERT ON questions
BEGIN
    INSERT INTO questions_fts(rowid, statement_text, code)
    VALUES (new.rowid, new.statement_text, new.code);
END;

CREATE TRIGGER IF NOT EXISTS questions_fts_ad AFTER DELETE ON questions
BEGIN
    INSERT INTO questions_fts(questions_fts, rowid, statement_text, code)
    VALUES ('delete', old.rowid, old.statement_text, old.code);
END;

CREATE TRIGGER IF NOT EXISTS questions_fts_au AFTER UPDATE ON questions
BEGIN
    INSERT INTO questions_fts(questions_fts, rowid, statement_text, code)
    VALUES ('delete', old.rowid, old.statement_text, old.code);
    INSERT INTO questions_fts(rowid, statement_text, code)
    VALUES (new.rowid, new.statement_text, new.code);
END;

CREATE VIRTUAL TABLE IF NOT EXISTS lessons_fts USING fts5(
    title, subtitle, search_text,
    content = 'lessons',
    tokenize = 'unicode61 remove_diacritics 2'
);

CREATE TRIGGER IF NOT EXISTS lessons_fts_ai AFTER INSERT ON lessons
BEGIN
    INSERT INTO lessons_fts(rowid, title, subtitle, search_text)
    VALUES (new.rowid, new.title, new.subtitle, new.search_text);
END;

CREATE TRIGGER IF NOT EXISTS lessons_fts_ad AFTER DELETE ON lessons
BEGIN
    INSERT INTO lessons_fts(lessons_fts, rowid, title, subtitle, search_text)
    VALUES ('delete', old.rowid, old.title, old.subtitle, old.search_text);
END;

CREATE TRIGGER IF NOT EXISTS lessons_fts_au AFTER UPDATE ON lessons
BEGIN
    INSERT INTO lessons_fts(lessons_fts, rowid, title, subtitle, search_text)
    VALUES ('delete', old.rowid, old.title, old.subtitle, old.search_text);
    INSERT INTO lessons_fts(rowid, title, subtitle, search_text)
    VALUES (new.rowid, new.title, new.subtitle, new.search_text);
END;

CREATE VIEW IF NOT EXISTS student_essay_prompts AS
SELECT rowid AS rowid, essay_prompts.*
FROM essay_prompts
WHERE CASE WHEN json_valid(metadata)
    THEN metadata ->> '$.transcription.status' END = 'verified';

CREATE VIRTUAL TABLE IF NOT EXISTS essay_prompts_fts USING fts5(
    title, theme,
    content = 'essay_prompts',
    tokenize = 'unicode61 remove_diacritics 2'
);

CREATE TRIGGER IF NOT EXISTS essay_prompts_fts_ai AFTER INSERT ON essay_prompts
BEGIN
    INSERT INTO essay_prompts_fts(rowid, title, theme)
    VALUES (new.rowid, new.title, new.theme);
END;

CREATE TRIGGER IF NOT EXISTS essay_prompts_fts_ad AFTER DELETE ON essay_prompts
BEGIN
    INSERT INTO essay_prompts_fts(essay_prompts_fts, rowid, title, theme)
    VALUES ('delete', old.rowid, old.title, old.theme);
END;

CREATE TRIGGER IF NOT EXISTS essay_prompts_fts_au AFTER UPDATE ON essay_prompts
BEGIN
    INSERT INTO essay_prompts_fts(essay_prompts_fts, rowid, title, theme)
    VALUES ('delete', old.rowid, old.title, old.theme);
    INSERT INTO essay_prompts_fts(rowid, title, theme)
    VALUES (new.rowid, new.title, new.theme);
END;

CREATE TRIGGER IF NOT EXISTS revision_institutions_insert
AFTER INSERT ON institutions
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_institutions_update
AFTER UPDATE ON institutions
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_institutions_delete
AFTER DELETE ON institutions
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_subjects_insert
AFTER INSERT ON subjects
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_subjects_update
AFTER UPDATE ON subjects
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_subjects_delete
AFTER DELETE ON subjects
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_assets_insert
AFTER INSERT ON assets
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_assets_update
AFTER UPDATE ON assets
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_assets_delete
AFTER DELETE ON assets
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_exams_insert
AFTER INSERT ON exams
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_exams_update
AFTER UPDATE ON exams
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_exams_delete
AFTER DELETE ON exams
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_courses_insert
AFTER INSERT ON courses
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_courses_update
AFTER UPDATE ON courses
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_courses_delete
AFTER DELETE ON courses
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_modules_insert
AFTER INSERT ON modules
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_modules_update
AFTER UPDATE ON modules
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_modules_delete
AFTER DELETE ON modules
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_lessons_insert
AFTER INSERT ON lessons
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_lessons_update
AFTER UPDATE ON lessons
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_lessons_delete
AFTER DELETE ON lessons
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_essay_prompts_insert
AFTER INSERT ON essay_prompts
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_essay_prompts_update
AFTER UPDATE ON essay_prompts
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_essay_prompts_delete
AFTER DELETE ON essay_prompts
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_questions_insert
AFTER INSERT ON questions
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_questions_update
AFTER UPDATE ON questions
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_questions_delete
AFTER DELETE ON questions
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_question_choices_insert
AFTER INSERT ON question_choices
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_question_choices_update
AFTER UPDATE ON question_choices
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_question_choices_delete
AFTER DELETE ON question_choices
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_question_solutions_insert
AFTER INSERT ON question_solutions
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_question_solutions_update
AFTER UPDATE ON question_solutions
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_question_solutions_delete
AFTER DELETE ON question_solutions
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_course_lessons_insert
AFTER INSERT ON course_lessons
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_course_lessons_update
AFTER UPDATE ON course_lessons
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_course_lessons_delete
AFTER DELETE ON course_lessons
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_essay_models_insert
AFTER INSERT ON essay_models
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_essay_models_update
AFTER UPDATE ON essay_models
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_essay_models_delete
AFTER DELETE ON essay_models
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_essay_repertoires_insert
AFTER INSERT ON essay_repertoires
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_essay_repertoires_update
AFTER UPDATE ON essay_repertoires
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_essay_repertoires_delete
AFTER DELETE ON essay_repertoires
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_training_tracks_insert
AFTER INSERT ON training_tracks
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_training_tracks_update
AFTER UPDATE ON training_tracks
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_training_tracks_delete
AFTER DELETE ON training_tracks
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_training_stages_insert
AFTER INSERT ON training_stages
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_training_stages_update
AFTER UPDATE ON training_stages
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_training_stages_delete
AFTER DELETE ON training_stages
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_training_items_insert
AFTER INSERT ON training_items
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_training_items_update
AFTER UPDATE ON training_items
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_training_items_delete
AFTER DELETE ON training_items
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_lesson_studies_insert
AFTER INSERT ON lesson_studies
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_lesson_studies_update
AFTER UPDATE ON lesson_studies
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_lesson_studies_delete
AFTER DELETE ON lesson_studies
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_course_study_orders_insert
AFTER INSERT ON course_study_orders
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_course_study_orders_update
AFTER UPDATE ON course_study_orders
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS revision_course_study_orders_delete
AFTER DELETE ON course_study_orders
BEGIN
    UPDATE export_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS asset_removal_insert
BEFORE INSERT ON assets
WHEN new.object_key IS NULL
 AND EXISTS (SELECT 1 FROM asset_generations
             WHERE key = new.key AND retired = new.key)
BEGIN
    SELECT RAISE(ABORT, 'media removal in progress');
END;

CREATE TRIGGER IF NOT EXISTS asset_removal_update
BEFORE UPDATE OF key, object_key ON assets
WHEN new.object_key IS NULL
 AND EXISTS (SELECT 1 FROM asset_generations
             WHERE key = new.key AND retired = new.key)
BEGIN
    SELECT RAISE(ABORT, 'media removal in progress');
END;

CREATE TRIGGER IF NOT EXISTS asset_catalog_revision_delete
AFTER DELETE ON assets
BEGIN
    UPDATE asset_catalog_revision SET version = 1 + version WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS asset_catalog_revision_update
AFTER UPDATE OF key, object_key, mime, bytes ON assets
WHEN old.key IS NOT new.key OR old.object_key IS NOT new.object_key
  OR old.mime IS NOT new.mime OR old.bytes IS NOT new.bytes
BEGIN
    UPDATE asset_catalog_revision SET version = 1 + version WHERE id = 1;
END;
