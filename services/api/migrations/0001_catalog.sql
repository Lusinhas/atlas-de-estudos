CREATE TABLE IF NOT EXISTS "institutions" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "short_name" TEXT NOT NULL,
    "created_at" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "institutions_slug_unique"
    ON "institutions" ("slug");

CREATE TABLE IF NOT EXISTS "courses" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "cover_asset_id" TEXT,
    "level" TEXT NOT NULL DEFAULT 'livre',
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "courses_slug_unique"
    ON "courses" ("slug");

CREATE TABLE IF NOT EXISTS "modules" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "course_id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "modules_course_slug_uq"
    ON "modules" ("course_id", "slug");

CREATE TABLE IF NOT EXISTS "assets" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "key" TEXT NOT NULL,
    "source_path" TEXT,
    "bucket" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "bytes" INTEGER NOT NULL DEFAULT 0,
    "alt" TEXT NOT NULL DEFAULT '',
    "caption" TEXT,
    "credit" TEXT,
    "blurhash" TEXT,
    "created_at" TEXT NOT NULL,
    "object_key" TEXT
);

CREATE INDEX IF NOT EXISTS "assets_object_key_idx"
    ON "assets" ("object_key")
    WHERE object_key IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "assets_source_path_unique"
    ON "assets" ("source_path");

CREATE UNIQUE INDEX IF NOT EXISTS "assets_key_unique"
    ON "assets" ("key");

CREATE TABLE IF NOT EXISTS "exams" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "source_key" TEXT,
    "institution_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "phase" TEXT NOT NULL DEFAULT '',
    "booklet" TEXT NOT NULL DEFAULT '',
    "kind" TEXT NOT NULL DEFAULT 'vestibular',
    "title" TEXT NOT NULL,
    "source_url" TEXT,
    "answer_url" TEXT,
    "question_count" INTEGER NOT NULL DEFAULT 0,
    "metadata" TEXT NOT NULL,
    "created_at" TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS "exams_chronology_idx"
    ON "exams" ("year" DESC, "id", "institution_id");

CREATE INDEX IF NOT EXISTS "exams_year_idx"
    ON "exams" ("year");

CREATE UNIQUE INDEX IF NOT EXISTS "exams_identity_uq"
    ON "exams" ("institution_id", "year", "phase", "booklet");

CREATE UNIQUE INDEX IF NOT EXISTS "exams_source_key_unique"
    ON "exams" ("source_key");

CREATE TABLE IF NOT EXISTS "subjects" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "parent_id" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS "subjects_parent_idx"
    ON "subjects" ("parent_id");

CREATE INDEX IF NOT EXISTS "subjects_area_idx"
    ON "subjects" ("area");

CREATE UNIQUE INDEX IF NOT EXISTS "subjects_slug_unique"
    ON "subjects" ("slug");

CREATE TABLE IF NOT EXISTS "lessons" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "source_key" TEXT,
    "module_id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "content" TEXT NOT NULL,
    "search_text" TEXT NOT NULL DEFAULT '',
    "cover_asset_id" TEXT,
    "reading_minutes" INTEGER NOT NULL DEFAULT 0,
    "published_at" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'base'
);

CREATE INDEX IF NOT EXISTS "lessons_catalog_idx"
    ON "lessons" ("module_id", "position", "id", "published_at", "kind");

CREATE INDEX IF NOT EXISTS "lessons_kind_idx"
    ON "lessons" ("kind");

CREATE INDEX IF NOT EXISTS "lessons_published_idx"
    ON "lessons" ("published_at");

CREATE INDEX IF NOT EXISTS "lessons_module_position_idx"
    ON "lessons" ("module_id", "position");

CREATE UNIQUE INDEX IF NOT EXISTS "lessons_slug_unique"
    ON "lessons" ("slug");

CREATE UNIQUE INDEX IF NOT EXISTS "lessons_source_key_unique"
    ON "lessons" ("source_key");

CREATE TABLE IF NOT EXISTS "essay_prompts" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "source_key" TEXT,
    "slug" TEXT NOT NULL,
    "institution_id" TEXT,
    "year" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "theme" TEXT NOT NULL,
    "context" TEXT NOT NULL,
    "source_url" TEXT,
    "cover_asset_id" TEXT,
    "created_at" TEXT NOT NULL,
    "metadata" TEXT NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS "essay_prompts_verified_year_idx"
    ON "essay_prompts" ("year" DESC, "slug")
    WHERE CASE WHEN json_valid(metadata) THEN metadata ->> '$.transcription.status' END = 'verified';

CREATE UNIQUE INDEX IF NOT EXISTS "essay_prompts_slug_unique"
    ON "essay_prompts" ("slug");

CREATE UNIQUE INDEX IF NOT EXISTS "essay_prompts_source_key_unique"
    ON "essay_prompts" ("source_key");

CREATE TABLE IF NOT EXISTS "questions" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "source_key" TEXT,
    "exam_id" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "code" TEXT,
    "subject_id" TEXT,
    "topic_id" TEXT,
    "kind" TEXT NOT NULL DEFAULT 'objetiva',
    "difficulty" TEXT,
    "statement" TEXT NOT NULL,
    "context" TEXT,
    "statement_text" TEXT NOT NULL DEFAULT '',
    "answer" TEXT,
    "source_url" TEXT,
    "page" INTEGER,
    "metadata" TEXT NOT NULL,
    "has_solution" INTEGER NOT NULL DEFAULT false,
    "created_at" TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS "questions_verified_exam_idx"
    ON "questions" ("exam_id", "number", "id")
    WHERE CASE WHEN json_valid(metadata) THEN metadata ->> '$.transcription.status' END = 'verified';

CREATE INDEX IF NOT EXISTS "questions_chronology_idx"
    ON "questions" ("created_at" DESC, "id");

CREATE INDEX IF NOT EXISTS "questions_exam_order_idx"
    ON "questions" ("exam_id", "number", "id");

CREATE INDEX IF NOT EXISTS "questions_created_idx"
    ON "questions" ("created_at");

CREATE INDEX IF NOT EXISTS "questions_difficulty_idx"
    ON "questions" ("difficulty");

CREATE INDEX IF NOT EXISTS "questions_kind_idx"
    ON "questions" ("kind");

CREATE INDEX IF NOT EXISTS "questions_subject_idx"
    ON "questions" ("subject_id");

CREATE INDEX IF NOT EXISTS "questions_exam_idx"
    ON "questions" ("exam_id");

CREATE UNIQUE INDEX IF NOT EXISTS "questions_source_key_unique"
    ON "questions" ("source_key");

CREATE TABLE IF NOT EXISTS "course_lessons" (
    "course_id" TEXT NOT NULL,
    "lesson_id" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY ("course_id", "lesson_id")
);

CREATE INDEX IF NOT EXISTS "course_lessons_course_position_idx"
    ON "course_lessons" ("course_id", "position");

CREATE TABLE IF NOT EXISTS "course_study_orders" (
    "course_slug" TEXT PRIMARY KEY NOT NULL,
    "lessons" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "essay_models" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "source_key" TEXT,
    "slug" TEXT NOT NULL,
    "prompt_id" TEXT,
    "institution_id" TEXT,
    "board" TEXT NOT NULL DEFAULT '',
    "year" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "theme" TEXT NOT NULL,
    "author" TEXT,
    "genre" TEXT,
    "score" TEXT,
    "max_score" TEXT,
    "content" TEXT NOT NULL,
    "comments" TEXT NOT NULL,
    "source_url" TEXT,
    "criteria_url" TEXT,
    "created_at" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "essay_models_slug_unique"
    ON "essay_models" ("slug");

CREATE UNIQUE INDEX IF NOT EXISTS "essay_models_source_key_unique"
    ON "essay_models" ("source_key");

CREATE TABLE IF NOT EXISTS "essay_repertoires" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "source_key" TEXT,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "author" TEXT,
    "idea" TEXT NOT NULL DEFAULT '',
    "uses" TEXT NOT NULL,
    "limit_note" TEXT,
    "source_url" TEXT,
    "created_at" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "essay_repertoires_slug_unique"
    ON "essay_repertoires" ("slug");

CREATE UNIQUE INDEX IF NOT EXISTS "essay_repertoires_source_key_unique"
    ON "essay_repertoires" ("source_key");

CREATE TABLE IF NOT EXISTS "lesson_studies" (
    "source_key" TEXT PRIMARY KEY NOT NULL,
    "document" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS "question_choices" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "question_id" TEXT NOT NULL,
    "letter" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "asset_id" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0
);

CREATE UNIQUE INDEX IF NOT EXISTS "question_choices_question_letter_uq"
    ON "question_choices" ("question_id", "letter");

CREATE TABLE IF NOT EXISTS "question_solutions" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "question_id" TEXT NOT NULL,
    "title" TEXT,
    "steps" TEXT NOT NULL,
    "why" TEXT,
    "parts" TEXT NOT NULL,
    "source_provider" TEXT,
    "source_url" TEXT,
    "source_page" INTEGER,
    "author" TEXT,
    "kind" TEXT NOT NULL DEFAULT 'editorial',
    "created_at" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "question_solutions_question_id_unique"
    ON "question_solutions" ("question_id");

CREATE TABLE IF NOT EXISTS "training_items" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "stage_id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "lesson_id" TEXT,
    "question_id" TEXT,
    "essay_prompt_id" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "note" TEXT,
    "created_at" TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS "training_items_stage_position_idx"
    ON "training_items" ("stage_id", "position");

CREATE TABLE IF NOT EXISTS "training_stages" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "track_id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "training_stages_track_slug_uq"
    ON "training_stages" ("track_id", "slug");

CREATE TABLE IF NOT EXISTS "training_tracks" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "area" TEXT,
    "cover_asset_id" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "training_tracks_slug_unique"
    ON "training_tracks" ("slug");
