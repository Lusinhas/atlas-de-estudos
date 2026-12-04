ALTER TABLE `lessons` ADD `kind` text DEFAULT 'base' NOT NULL;--> statement-breakpoint
CREATE INDEX `lessons_kind_idx` ON `lessons` (`kind`);