DROP TRIGGER IF EXISTS revision_assets_delete;
DROP TRIGGER IF EXISTS revision_assets_insert;
DROP TRIGGER IF EXISTS revision_assets_update;
DROP TRIGGER IF EXISTS revision_course_lessons_delete;
DROP TRIGGER IF EXISTS revision_course_lessons_insert;
DROP TRIGGER IF EXISTS revision_course_lessons_update;
DROP TRIGGER IF EXISTS revision_course_study_orders_delete;
DROP TRIGGER IF EXISTS revision_course_study_orders_insert;
DROP TRIGGER IF EXISTS revision_course_study_orders_update;
DROP TRIGGER IF EXISTS revision_courses_delete;
DROP TRIGGER IF EXISTS revision_courses_insert;
DROP TRIGGER IF EXISTS revision_courses_update;
DROP TRIGGER IF EXISTS revision_essay_models_delete;
DROP TRIGGER IF EXISTS revision_essay_models_insert;
DROP TRIGGER IF EXISTS revision_essay_models_update;
DROP TRIGGER IF EXISTS revision_essay_prompts_delete;
DROP TRIGGER IF EXISTS revision_essay_prompts_insert;
DROP TRIGGER IF EXISTS revision_essay_prompts_update;
DROP TRIGGER IF EXISTS revision_essay_repertoires_delete;
DROP TRIGGER IF EXISTS revision_essay_repertoires_insert;
DROP TRIGGER IF EXISTS revision_essay_repertoires_update;
DROP TRIGGER IF EXISTS revision_exams_delete;
DROP TRIGGER IF EXISTS revision_exams_insert;
DROP TRIGGER IF EXISTS revision_exams_update;
DROP TRIGGER IF EXISTS revision_institutions_delete;
DROP TRIGGER IF EXISTS revision_institutions_insert;
DROP TRIGGER IF EXISTS revision_institutions_update;
DROP TRIGGER IF EXISTS revision_lesson_studies_delete;
DROP TRIGGER IF EXISTS revision_lesson_studies_insert;
DROP TRIGGER IF EXISTS revision_lesson_studies_update;
DROP TRIGGER IF EXISTS revision_lessons_delete;
DROP TRIGGER IF EXISTS revision_lessons_insert;
DROP TRIGGER IF EXISTS revision_lessons_update;
DROP TRIGGER IF EXISTS revision_modules_delete;
DROP TRIGGER IF EXISTS revision_modules_insert;
DROP TRIGGER IF EXISTS revision_modules_update;
DROP TRIGGER IF EXISTS revision_question_choices_delete;
DROP TRIGGER IF EXISTS revision_question_choices_insert;
DROP TRIGGER IF EXISTS revision_question_choices_update;
DROP TRIGGER IF EXISTS revision_question_solutions_delete;
DROP TRIGGER IF EXISTS revision_question_solutions_insert;
DROP TRIGGER IF EXISTS revision_question_solutions_update;
DROP TRIGGER IF EXISTS revision_questions_delete;
DROP TRIGGER IF EXISTS revision_questions_insert;
DROP TRIGGER IF EXISTS revision_questions_update;
DROP TRIGGER IF EXISTS revision_subjects_delete;
DROP TRIGGER IF EXISTS revision_subjects_insert;
DROP TRIGGER IF EXISTS revision_subjects_update;
DROP TRIGGER IF EXISTS revision_training_items_delete;
DROP TRIGGER IF EXISTS revision_training_items_insert;
DROP TRIGGER IF EXISTS revision_training_items_update;
DROP TRIGGER IF EXISTS revision_training_stages_delete;
DROP TRIGGER IF EXISTS revision_training_stages_insert;
DROP TRIGGER IF EXISTS revision_training_stages_update;
DROP TRIGGER IF EXISTS revision_training_tracks_delete;
DROP TRIGGER IF EXISTS revision_training_tracks_insert;
DROP TRIGGER IF EXISTS revision_training_tracks_update;

DROP TRIGGER IF EXISTS editorial_choices_delete;
DROP TRIGGER IF EXISTS editorial_choices_insert;
DROP TRIGGER IF EXISTS editorial_choices_update;
DROP TRIGGER IF EXISTS editorial_essays_delete;
DROP TRIGGER IF EXISTS editorial_essays_insert;
DROP TRIGGER IF EXISTS editorial_essays_update;
DROP TRIGGER IF EXISTS editorial_exams_delete;
DROP TRIGGER IF EXISTS editorial_exams_insert;
DROP TRIGGER IF EXISTS editorial_exams_update;
DROP TRIGGER IF EXISTS editorial_lessons_delete;
DROP TRIGGER IF EXISTS editorial_lessons_insert;
DROP TRIGGER IF EXISTS editorial_lessons_update;
DROP TRIGGER IF EXISTS editorial_questions_delete;
DROP TRIGGER IF EXISTS editorial_questions_insert;
DROP TRIGGER IF EXISTS editorial_questions_update;

DROP TRIGGER IF EXISTS sim_choice_changed;
DROP TRIGGER IF EXISTS sim_choice_created;
DROP TRIGGER IF EXISTS sim_choice_removed;
DROP TRIGGER IF EXISTS sim_question_changed;
DROP TRIGGER IF EXISTS sim_question_created;
DROP TRIGGER IF EXISTS sim_question_removed;

DROP TRIGGER IF EXISTS asset_catalog_revision_delete;
DROP TRIGGER IF EXISTS asset_catalog_revision_update;

CREATE TRIGGER IF NOT EXISTS atlas_previous_question_choices
AFTER UPDATE OF question_id ON question_choices
WHEN old.question_id<>new.question_id BEGIN
    UPDATE editorial_revisions SET revision=lower(hex(randomblob(16)))
        WHERE resource='questions' AND id=old.question_id;
    UPDATE simulation_versions SET version=lower(hex(randomblob(16)))
        WHERE question_id=old.question_id;
END;

CREATE TRIGGER IF NOT EXISTS atlas_previous_question_solutions
AFTER UPDATE OF question_id ON question_solutions
WHEN old.question_id<>new.question_id BEGIN
    UPDATE editorial_revisions SET revision=lower(hex(randomblob(16)))
        WHERE resource='questions' AND id=old.question_id;
    UPDATE simulation_versions SET version=lower(hex(randomblob(16)))
        WHERE question_id=old.question_id;
END;
