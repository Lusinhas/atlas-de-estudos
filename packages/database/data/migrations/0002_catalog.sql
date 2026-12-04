CREATE INDEX `exams_chronology_idx` ON `exams` ("year" DESC,`id`,`institution_id`);--> statement-breakpoint
CREATE INDEX `lessons_catalog_idx` ON `lessons` (`module_id`,`position`,`id`,`published_at`,`kind`);--> statement-breakpoint
CREATE INDEX `questions_exam_order_idx` ON `questions` (`exam_id`,`number`,`id`);