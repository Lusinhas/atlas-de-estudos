INSERT OR IGNORE INTO export_revision VALUES (1, lower(hex(randomblob(16))), 1);
INSERT OR IGNORE INTO asset_catalog_revision VALUES (1, 1);
CREATE TRIGGER IF NOT EXISTS atlas_institutions_insert
AFTER INSERT ON institutions BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_institutions_update
AFTER UPDATE ON institutions BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_institutions_delete
AFTER DELETE ON institutions BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_assets_insert
AFTER INSERT ON assets BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    UPDATE asset_catalog_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('assets', new.id, lower(hex(randomblob(16))));
END;
CREATE TRIGGER IF NOT EXISTS atlas_assets_update
AFTER UPDATE ON assets BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    UPDATE asset_catalog_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('assets', new.id, lower(hex(randomblob(16))));
END;
CREATE TRIGGER IF NOT EXISTS atlas_assets_delete
AFTER DELETE ON assets BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    UPDATE asset_catalog_revision SET version = version + 1 WHERE id = 1;
    DELETE FROM editorial_revisions WHERE resource = 'assets' AND id = old.id;
END;
CREATE TRIGGER IF NOT EXISTS atlas_subjects_insert
AFTER INSERT ON subjects BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_subjects_update
AFTER UPDATE ON subjects BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_subjects_delete
AFTER DELETE ON subjects BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_courses_insert
AFTER INSERT ON courses BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_courses_update
AFTER UPDATE ON courses BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_courses_delete
AFTER DELETE ON courses BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_modules_insert
AFTER INSERT ON modules BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_modules_update
AFTER UPDATE ON modules BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_modules_delete
AFTER DELETE ON modules BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_lessons_insert
AFTER INSERT ON lessons BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('lessons', new.id, lower(hex(randomblob(16))));
END;
CREATE TRIGGER IF NOT EXISTS atlas_lessons_update
AFTER UPDATE ON lessons BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('lessons', new.id, lower(hex(randomblob(16))));
END;
CREATE TRIGGER IF NOT EXISTS atlas_lessons_delete
AFTER DELETE ON lessons BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    DELETE FROM editorial_revisions WHERE resource = 'lessons' AND id = old.id;
END;
CREATE TRIGGER IF NOT EXISTS atlas_course_lessons_insert
AFTER INSERT ON course_lessons BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_course_lessons_update
AFTER UPDATE ON course_lessons BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_course_lessons_delete
AFTER DELETE ON course_lessons BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_course_study_orders_insert
AFTER INSERT ON course_study_orders BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_course_study_orders_update
AFTER UPDATE ON course_study_orders BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_course_study_orders_delete
AFTER DELETE ON course_study_orders BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_lesson_studies_insert
AFTER INSERT ON lesson_studies BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_lesson_studies_update
AFTER UPDATE ON lesson_studies BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_lesson_studies_delete
AFTER DELETE ON lesson_studies BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_exams_insert
AFTER INSERT ON exams BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('exams', new.id, lower(hex(randomblob(16))));
END;
CREATE TRIGGER IF NOT EXISTS atlas_exams_update
AFTER UPDATE ON exams BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('exams', new.id, lower(hex(randomblob(16))));
END;
CREATE TRIGGER IF NOT EXISTS atlas_exams_delete
AFTER DELETE ON exams BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    DELETE FROM editorial_revisions WHERE resource = 'exams' AND id = old.id;
END;
CREATE TRIGGER IF NOT EXISTS atlas_questions_insert
AFTER INSERT ON questions BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('questions', new.id, lower(hex(randomblob(16))));
    INSERT OR REPLACE INTO simulation_versions(question_id, version)
    SELECT new.id, lower(hex(randomblob(16)))
    WHERE EXISTS (SELECT 1 FROM questions WHERE id = new.id);
END;
CREATE TRIGGER IF NOT EXISTS atlas_questions_update
AFTER UPDATE ON questions BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('questions', new.id, lower(hex(randomblob(16))));
    INSERT OR REPLACE INTO simulation_versions(question_id, version)
    SELECT new.id, lower(hex(randomblob(16)))
    WHERE EXISTS (SELECT 1 FROM questions WHERE id = new.id);
END;
CREATE TRIGGER IF NOT EXISTS atlas_questions_delete
AFTER DELETE ON questions BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    DELETE FROM editorial_revisions WHERE resource = 'questions' AND id = old.id;
    DELETE FROM simulation_versions WHERE question_id = old.id;
END;
CREATE TRIGGER IF NOT EXISTS atlas_question_choices_insert
AFTER INSERT ON question_choices BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('questions', new.question_id, lower(hex(randomblob(16))));
    INSERT OR REPLACE INTO simulation_versions(question_id, version)
    SELECT new.question_id, lower(hex(randomblob(16)))
    WHERE EXISTS (SELECT 1 FROM questions WHERE id = new.question_id);
END;
CREATE TRIGGER IF NOT EXISTS atlas_question_choices_update
AFTER UPDATE ON question_choices BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('questions', new.question_id, lower(hex(randomblob(16))));
    INSERT OR REPLACE INTO simulation_versions(question_id, version)
    SELECT new.question_id, lower(hex(randomblob(16)))
    WHERE EXISTS (SELECT 1 FROM questions WHERE id = new.question_id);
END;
CREATE TRIGGER IF NOT EXISTS atlas_question_choices_delete
AFTER DELETE ON question_choices BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('questions', old.question_id, lower(hex(randomblob(16))));
    INSERT OR REPLACE INTO simulation_versions(question_id, version)
    SELECT old.question_id, lower(hex(randomblob(16)))
    WHERE EXISTS (SELECT 1 FROM questions WHERE id = old.question_id);
END;
CREATE TRIGGER IF NOT EXISTS atlas_question_solutions_insert
AFTER INSERT ON question_solutions BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('questions', new.question_id, lower(hex(randomblob(16))));
    INSERT OR REPLACE INTO simulation_versions(question_id, version)
    SELECT new.question_id, lower(hex(randomblob(16)))
    WHERE EXISTS (SELECT 1 FROM questions WHERE id = new.question_id);
END;
CREATE TRIGGER IF NOT EXISTS atlas_question_solutions_update
AFTER UPDATE ON question_solutions BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('questions', new.question_id, lower(hex(randomblob(16))));
    INSERT OR REPLACE INTO simulation_versions(question_id, version)
    SELECT new.question_id, lower(hex(randomblob(16)))
    WHERE EXISTS (SELECT 1 FROM questions WHERE id = new.question_id);
END;
CREATE TRIGGER IF NOT EXISTS atlas_question_solutions_delete
AFTER DELETE ON question_solutions BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('questions', old.question_id, lower(hex(randomblob(16))));
    INSERT OR REPLACE INTO simulation_versions(question_id, version)
    SELECT old.question_id, lower(hex(randomblob(16)))
    WHERE EXISTS (SELECT 1 FROM questions WHERE id = old.question_id);
END;
CREATE TRIGGER IF NOT EXISTS atlas_essay_prompts_insert
AFTER INSERT ON essay_prompts BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('essays', new.id, lower(hex(randomblob(16))));
END;
CREATE TRIGGER IF NOT EXISTS atlas_essay_prompts_update
AFTER UPDATE ON essay_prompts BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    INSERT OR REPLACE INTO editorial_revisions(resource, id, revision)
    VALUES ('essays', new.id, lower(hex(randomblob(16))));
END;
CREATE TRIGGER IF NOT EXISTS atlas_essay_prompts_delete
AFTER DELETE ON essay_prompts BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
    DELETE FROM editorial_revisions WHERE resource = 'essays' AND id = old.id;
END;
CREATE TRIGGER IF NOT EXISTS atlas_essay_models_insert
AFTER INSERT ON essay_models BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_essay_models_update
AFTER UPDATE ON essay_models BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_essay_models_delete
AFTER DELETE ON essay_models BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_essay_repertoires_insert
AFTER INSERT ON essay_repertoires BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_essay_repertoires_update
AFTER UPDATE ON essay_repertoires BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_essay_repertoires_delete
AFTER DELETE ON essay_repertoires BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_training_tracks_insert
AFTER INSERT ON training_tracks BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_training_tracks_update
AFTER UPDATE ON training_tracks BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_training_tracks_delete
AFTER DELETE ON training_tracks BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_training_stages_insert
AFTER INSERT ON training_stages BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_training_stages_update
AFTER UPDATE ON training_stages BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_training_stages_delete
AFTER DELETE ON training_stages BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_training_items_insert
AFTER INSERT ON training_items BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_training_items_update
AFTER UPDATE ON training_items BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
CREATE TRIGGER IF NOT EXISTS atlas_training_items_delete
AFTER DELETE ON training_items BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
INSERT OR IGNORE INTO editorial_revisions(resource, id, revision)
SELECT 'assets', id, lower(hex(randomblob(16))) FROM assets;
INSERT OR IGNORE INTO editorial_revisions(resource, id, revision)
SELECT 'exams', id, lower(hex(randomblob(16))) FROM exams;
INSERT OR IGNORE INTO editorial_revisions(resource, id, revision)
SELECT 'questions', id, lower(hex(randomblob(16))) FROM questions;
INSERT OR IGNORE INTO editorial_revisions(resource, id, revision)
SELECT 'lessons', id, lower(hex(randomblob(16))) FROM lessons;
INSERT OR IGNORE INTO editorial_revisions(resource, id, revision)
SELECT 'essays', id, lower(hex(randomblob(16))) FROM essay_prompts;
INSERT OR IGNORE INTO simulation_versions(question_id,version)
SELECT id, lower(hex(randomblob(16))) FROM questions;
