CREATE TABLE IF NOT EXISTS `export_revision` (
	`id` integer PRIMARY KEY NOT NULL,
	`generation` text NOT NULL,
	`version` integer NOT NULL,
	CONSTRAINT "export_revision_singleton" CHECK("export_revision"."id" = 1)
);
--> statement-breakpoint
INSERT INTO export_revision (id, generation, version)
VALUES (1, lower(hex(randomblob(16))), 0)
ON CONFLICT (id) DO NOTHING;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_institutions_insert
AFTER INSERT ON institutions
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_institutions_update
AFTER UPDATE ON institutions
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_institutions_delete
AFTER DELETE ON institutions
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_subjects_insert
AFTER INSERT ON subjects
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_subjects_update
AFTER UPDATE ON subjects
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_subjects_delete
AFTER DELETE ON subjects
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_assets_insert
AFTER INSERT ON assets
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_assets_update
AFTER UPDATE ON assets
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_assets_delete
AFTER DELETE ON assets
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_exams_insert
AFTER INSERT ON exams
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_exams_update
AFTER UPDATE ON exams
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_exams_delete
AFTER DELETE ON exams
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_courses_insert
AFTER INSERT ON courses
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_courses_update
AFTER UPDATE ON courses
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_courses_delete
AFTER DELETE ON courses
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_modules_insert
AFTER INSERT ON modules
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_modules_update
AFTER UPDATE ON modules
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_modules_delete
AFTER DELETE ON modules
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_lessons_insert
AFTER INSERT ON lessons
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_lessons_update
AFTER UPDATE ON lessons
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_lessons_delete
AFTER DELETE ON lessons
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_essay_prompts_insert
AFTER INSERT ON essay_prompts
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_essay_prompts_update
AFTER UPDATE ON essay_prompts
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_essay_prompts_delete
AFTER DELETE ON essay_prompts
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_questions_insert
AFTER INSERT ON questions
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_questions_update
AFTER UPDATE ON questions
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_questions_delete
AFTER DELETE ON questions
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_question_choices_insert
AFTER INSERT ON question_choices
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_question_choices_update
AFTER UPDATE ON question_choices
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_question_choices_delete
AFTER DELETE ON question_choices
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_question_solutions_insert
AFTER INSERT ON question_solutions
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_question_solutions_update
AFTER UPDATE ON question_solutions
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_question_solutions_delete
AFTER DELETE ON question_solutions
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_course_lessons_insert
AFTER INSERT ON course_lessons
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_course_lessons_update
AFTER UPDATE ON course_lessons
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_course_lessons_delete
AFTER DELETE ON course_lessons
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_essay_models_insert
AFTER INSERT ON essay_models
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_essay_models_update
AFTER UPDATE ON essay_models
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_essay_models_delete
AFTER DELETE ON essay_models
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_essay_repertoires_insert
AFTER INSERT ON essay_repertoires
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_essay_repertoires_update
AFTER UPDATE ON essay_repertoires
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_essay_repertoires_delete
AFTER DELETE ON essay_repertoires
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_training_tracks_insert
AFTER INSERT ON training_tracks
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_training_tracks_update
AFTER UPDATE ON training_tracks
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_training_tracks_delete
AFTER DELETE ON training_tracks
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_training_stages_insert
AFTER INSERT ON training_stages
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_training_stages_update
AFTER UPDATE ON training_stages
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_training_stages_delete
AFTER DELETE ON training_stages
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_training_items_insert
AFTER INSERT ON training_items
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_training_items_update
AFTER UPDATE ON training_items
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_training_items_delete
AFTER DELETE ON training_items
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_lesson_studies_insert
AFTER INSERT ON lesson_studies
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_lesson_studies_update
AFTER UPDATE ON lesson_studies
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_lesson_studies_delete
AFTER DELETE ON lesson_studies
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_course_study_orders_insert
AFTER INSERT ON course_study_orders
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_course_study_orders_update
AFTER UPDATE ON course_study_orders
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS revision_course_study_orders_delete
AFTER DELETE ON course_study_orders
BEGIN
  UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;
