CREATE TABLE `admin_audit_log` (
	`id` text PRIMARY KEY NOT NULL,
	`admin_id` text,
	`action` text NOT NULL,
	`resource_type` text NOT NULL,
	`resource_id` text,
	`metadata` text NOT NULL,
	`ip` text,
	`request_id` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `admin_audit_created_idx` ON `admin_audit_log` (`created_at`);--> statement-breakpoint
CREATE TABLE `admin_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`admin_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`csrf_hash` text NOT NULL,
	`ip` text,
	`user_agent` text,
	`created_at` text NOT NULL,
	`expires_at` text NOT NULL,
	`last_used_at` text NOT NULL,
	`revoked_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_sessions_token_hash_unique` ON `admin_sessions` (`token_hash`);--> statement-breakpoint
CREATE INDEX `admin_sessions_admin_idx` ON `admin_sessions` (`admin_id`);--> statement-breakpoint
CREATE INDEX `admin_sessions_expires_idx` ON `admin_sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE `admin_users` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`password_hash` text,
	`disabled` integer DEFAULT false NOT NULL,
	`last_login_at` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `admin_users_username_unique` ON `admin_users` (`username`);--> statement-breakpoint
CREATE TABLE `assets` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`source_path` text,
	`bucket` text NOT NULL,
	`mime` text NOT NULL,
	`width` integer,
	`height` integer,
	`bytes` integer DEFAULT 0 NOT NULL,
	`alt` text DEFAULT '' NOT NULL,
	`caption` text,
	`credit` text,
	`blurhash` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `assets_key_unique` ON `assets` (`key`);--> statement-breakpoint
CREATE UNIQUE INDEX `assets_source_path_unique` ON `assets` (`source_path`);--> statement-breakpoint
CREATE TABLE `course_lessons` (
	`course_id` text NOT NULL,
	`lesson_id` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`course_id`, `lesson_id`)
);
--> statement-breakpoint
CREATE INDEX `course_lessons_course_position_idx` ON `course_lessons` (`course_id`,`position`);--> statement-breakpoint
CREATE TABLE `courses` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`area` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`cover_asset_id` text,
	`level` text DEFAULT 'livre' NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `courses_slug_unique` ON `courses` (`slug`);--> statement-breakpoint
CREATE TABLE `essay_models` (
	`id` text PRIMARY KEY NOT NULL,
	`source_key` text,
	`slug` text NOT NULL,
	`prompt_id` text,
	`institution_id` text,
	`board` text DEFAULT '' NOT NULL,
	`year` integer NOT NULL,
	`title` text NOT NULL,
	`theme` text NOT NULL,
	`author` text,
	`genre` text,
	`score` text,
	`max_score` text,
	`content` text NOT NULL,
	`comments` text NOT NULL,
	`source_url` text,
	`criteria_url` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `essay_models_source_key_unique` ON `essay_models` (`source_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `essay_models_slug_unique` ON `essay_models` (`slug`);--> statement-breakpoint
CREATE TABLE `essay_prompts` (
	`id` text PRIMARY KEY NOT NULL,
	`source_key` text,
	`slug` text NOT NULL,
	`institution_id` text,
	`year` integer NOT NULL,
	`title` text NOT NULL,
	`theme` text NOT NULL,
	`context` text NOT NULL,
	`source_url` text,
	`cover_asset_id` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `essay_prompts_source_key_unique` ON `essay_prompts` (`source_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `essay_prompts_slug_unique` ON `essay_prompts` (`slug`);--> statement-breakpoint
CREATE TABLE `essay_repertoires` (
	`id` text PRIMARY KEY NOT NULL,
	`source_key` text,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`author` text,
	`idea` text DEFAULT '' NOT NULL,
	`uses` text NOT NULL,
	`limit_note` text,
	`source_url` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `essay_repertoires_source_key_unique` ON `essay_repertoires` (`source_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `essay_repertoires_slug_unique` ON `essay_repertoires` (`slug`);--> statement-breakpoint
CREATE TABLE `exams` (
	`id` text PRIMARY KEY NOT NULL,
	`source_key` text,
	`institution_id` text NOT NULL,
	`year` integer NOT NULL,
	`phase` text DEFAULT '' NOT NULL,
	`booklet` text DEFAULT '' NOT NULL,
	`kind` text DEFAULT 'vestibular' NOT NULL,
	`title` text NOT NULL,
	`source_url` text,
	`answer_url` text,
	`question_count` integer DEFAULT 0 NOT NULL,
	`metadata` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `exams_source_key_unique` ON `exams` (`source_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `exams_identity_uq` ON `exams` (`institution_id`,`year`,`phase`,`booklet`);--> statement-breakpoint
CREATE INDEX `exams_year_idx` ON `exams` (`year`);--> statement-breakpoint
CREATE TABLE `institutions` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`short_name` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `institutions_slug_unique` ON `institutions` (`slug`);--> statement-breakpoint
CREATE TABLE `lessons` (
	`id` text PRIMARY KEY NOT NULL,
	`source_key` text,
	`module_id` text NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`subtitle` text,
	`content` text NOT NULL,
	`search_text` text DEFAULT '' NOT NULL,
	`cover_asset_id` text,
	`reading_minutes` integer DEFAULT 0 NOT NULL,
	`published_at` text,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lessons_source_key_unique` ON `lessons` (`source_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `lessons_slug_unique` ON `lessons` (`slug`);--> statement-breakpoint
CREATE INDEX `lessons_module_position_idx` ON `lessons` (`module_id`,`position`);--> statement-breakpoint
CREATE INDEX `lessons_published_idx` ON `lessons` (`published_at`);--> statement-breakpoint
CREATE TABLE `modules` (
	`id` text PRIMARY KEY NOT NULL,
	`course_id` text NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `modules_course_slug_uq` ON `modules` (`course_id`,`slug`);--> statement-breakpoint
CREATE TABLE `question_choices` (
	`id` text PRIMARY KEY NOT NULL,
	`question_id` text NOT NULL,
	`letter` text NOT NULL,
	`content` text NOT NULL,
	`asset_id` text,
	`position` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `question_choices_question_letter_uq` ON `question_choices` (`question_id`,`letter`);--> statement-breakpoint
CREATE TABLE `question_solutions` (
	`id` text PRIMARY KEY NOT NULL,
	`question_id` text NOT NULL,
	`title` text,
	`steps` text NOT NULL,
	`why` text,
	`parts` text NOT NULL,
	`source_provider` text,
	`source_url` text,
	`source_page` integer,
	`author` text,
	`kind` text DEFAULT 'editorial' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `question_solutions_question_id_unique` ON `question_solutions` (`question_id`);--> statement-breakpoint
CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`source_key` text,
	`exam_id` text NOT NULL,
	`number` integer NOT NULL,
	`code` text,
	`subject_id` text,
	`topic_id` text,
	`kind` text DEFAULT 'objetiva' NOT NULL,
	`difficulty` text,
	`statement` text NOT NULL,
	`context` text,
	`statement_text` text DEFAULT '' NOT NULL,
	`answer` text,
	`source_url` text,
	`page` integer,
	`metadata` text NOT NULL,
	`has_solution` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `questions_source_key_unique` ON `questions` (`source_key`);--> statement-breakpoint
CREATE INDEX `questions_exam_idx` ON `questions` (`exam_id`);--> statement-breakpoint
CREATE INDEX `questions_subject_idx` ON `questions` (`subject_id`);--> statement-breakpoint
CREATE INDEX `questions_kind_idx` ON `questions` (`kind`);--> statement-breakpoint
CREATE INDEX `questions_difficulty_idx` ON `questions` (`difficulty`);--> statement-breakpoint
CREATE INDEX `questions_created_idx` ON `questions` (`created_at`);--> statement-breakpoint
CREATE TABLE `subjects` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`area` text NOT NULL,
	`parent_id` text,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `subjects_slug_unique` ON `subjects` (`slug`);--> statement-breakpoint
CREATE INDEX `subjects_area_idx` ON `subjects` (`area`);--> statement-breakpoint
CREATE INDEX `subjects_parent_idx` ON `subjects` (`parent_id`);--> statement-breakpoint
CREATE TABLE `training_items` (
	`id` text PRIMARY KEY NOT NULL,
	`stage_id` text NOT NULL,
	`kind` text NOT NULL,
	`lesson_id` text,
	`question_id` text,
	`essay_prompt_id` text,
	`position` integer DEFAULT 0 NOT NULL,
	`note` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `training_items_stage_position_idx` ON `training_items` (`stage_id`,`position`);--> statement-breakpoint
CREATE TABLE `training_stages` (
	`id` text PRIMARY KEY NOT NULL,
	`track_id` text NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `training_stages_track_slug_uq` ON `training_stages` (`track_id`,`slug`);--> statement-breakpoint
CREATE TABLE `training_tracks` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`area` text,
	`cover_asset_id` text,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `training_tracks_slug_unique` ON `training_tracks` (`slug`);--> statement-breakpoint
CREATE TABLE `vault_devices` (
	`vault_id` text NOT NULL,
	`device_id` text NOT NULL,
	`name` text NOT NULL,
	`platform` text,
	`last_seen_at` text NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`vault_id`, `device_id`)
);
--> statement-breakpoint
CREATE INDEX `vault_devices_last_seen_idx` ON `vault_devices` (`vault_id`,`last_seen_at`);--> statement-breakpoint
CREATE TABLE `vault_records` (
	`vault_id` text NOT NULL,
	`collection` text NOT NULL,
	`record_id` text NOT NULL,
	`ciphertext` text NOT NULL,
	`iv` text NOT NULL,
	`version` integer NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	`device_id` text NOT NULL,
	`server_updated_at` text NOT NULL,
	PRIMARY KEY(`vault_id`, `collection`, `record_id`)
);
--> statement-breakpoint
CREATE INDEX `vault_records_cursor_idx` ON `vault_records` (`vault_id`,`server_updated_at`,`record_id`,`collection`);--> statement-breakpoint
CREATE TABLE `vaults` (
	`id` text PRIMARY KEY NOT NULL,
	`auth_hash` text NOT NULL,
	`created_at` text NOT NULL,
	`last_seen_at` text NOT NULL,
	`deleted_at` text
);
--> statement-breakpoint
CREATE VIRTUAL TABLE `questions_fts` USING fts5(
  statement_text,
  code,
  content='questions',
  content_rowid='rowid',
  tokenize='unicode61 remove_diacritics 2'
);--> statement-breakpoint
CREATE TRIGGER `questions_fts_ai` AFTER INSERT ON `questions` BEGIN
  INSERT INTO questions_fts(rowid, statement_text, code) VALUES (new.rowid, new.statement_text, new.code);
END;--> statement-breakpoint
CREATE TRIGGER `questions_fts_ad` AFTER DELETE ON `questions` BEGIN
  INSERT INTO questions_fts(questions_fts, rowid, statement_text, code) VALUES ('delete', old.rowid, old.statement_text, old.code);
END;--> statement-breakpoint
CREATE TRIGGER `questions_fts_au` AFTER UPDATE ON `questions` BEGIN
  INSERT INTO questions_fts(questions_fts, rowid, statement_text, code) VALUES ('delete', old.rowid, old.statement_text, old.code);
  INSERT INTO questions_fts(rowid, statement_text, code) VALUES (new.rowid, new.statement_text, new.code);
END;--> statement-breakpoint
CREATE VIRTUAL TABLE `lessons_fts` USING fts5(
  title,
  subtitle,
  search_text,
  content='lessons',
  content_rowid='rowid',
  tokenize='unicode61 remove_diacritics 2'
);--> statement-breakpoint
CREATE TRIGGER `lessons_fts_ai` AFTER INSERT ON `lessons` BEGIN
  INSERT INTO lessons_fts(rowid, title, subtitle, search_text) VALUES (new.rowid, new.title, new.subtitle, new.search_text);
END;--> statement-breakpoint
CREATE TRIGGER `lessons_fts_ad` AFTER DELETE ON `lessons` BEGIN
  INSERT INTO lessons_fts(lessons_fts, rowid, title, subtitle, search_text) VALUES ('delete', old.rowid, old.title, old.subtitle, old.search_text);
END;--> statement-breakpoint
CREATE TRIGGER `lessons_fts_au` AFTER UPDATE ON `lessons` BEGIN
  INSERT INTO lessons_fts(lessons_fts, rowid, title, subtitle, search_text) VALUES ('delete', old.rowid, old.title, old.subtitle, old.search_text);
  INSERT INTO lessons_fts(rowid, title, subtitle, search_text) VALUES (new.rowid, new.title, new.subtitle, new.search_text);
END;--> statement-breakpoint
CREATE VIRTUAL TABLE `essay_prompts_fts` USING fts5(
  title,
  theme,
  content='essay_prompts',
  content_rowid='rowid',
  tokenize='unicode61 remove_diacritics 2'
);--> statement-breakpoint
CREATE TRIGGER `essay_prompts_fts_ai` AFTER INSERT ON `essay_prompts` BEGIN
  INSERT INTO essay_prompts_fts(rowid, title, theme) VALUES (new.rowid, new.title, new.theme);
END;--> statement-breakpoint
CREATE TRIGGER `essay_prompts_fts_ad` AFTER DELETE ON `essay_prompts` BEGIN
  INSERT INTO essay_prompts_fts(essay_prompts_fts, rowid, title, theme) VALUES ('delete', old.rowid, old.title, old.theme);
END;--> statement-breakpoint
CREATE TRIGGER `essay_prompts_fts_au` AFTER UPDATE ON `essay_prompts` BEGIN
  INSERT INTO essay_prompts_fts(essay_prompts_fts, rowid, title, theme) VALUES ('delete', old.rowid, old.title, old.theme);
  INSERT INTO essay_prompts_fts(rowid, title, theme) VALUES (new.rowid, new.title, new.theme);
END;--> statement-breakpoint
