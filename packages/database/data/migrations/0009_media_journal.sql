CREATE TABLE `asset_uploads` (
	`location` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`abandoned` integer DEFAULT 0 NOT NULL,
	`next_check_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `asset_uploads_check_idx` ON `asset_uploads` (`next_check_at`,`location`);--> statement-breakpoint
ALTER TABLE `asset_generations` ADD `cleanup_at` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `asset_generations` ADD `cleanup_uncertain` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX `asset_generations_cleanup_idx` ON `asset_generations` (`cleanup_at`,`sequence`) WHERE "retired" IS NOT NULL;
--> statement-breakpoint
CREATE INDEX `assets_object_key_idx` ON `assets` (`object_key`) WHERE "object_key" IS NOT NULL;
--> statement-breakpoint
CREATE INDEX `asset_generations_asset_idx` ON `asset_generations` (`asset_id`);
--> statement-breakpoint
CREATE TABLE `asset_catalog_revision` (
  `id` integer PRIMARY KEY NOT NULL,
  `version` integer DEFAULT 0 NOT NULL,
  CONSTRAINT "asset_catalog_revision_singleton" CHECK("asset_catalog_revision"."id" = 1)
);
--> statement-breakpoint
INSERT INTO asset_catalog_revision (id, version) VALUES (1, 0);
--> statement-breakpoint
CREATE TRIGGER asset_catalog_revision_delete AFTER DELETE ON assets
BEGIN
  UPDATE asset_catalog_revision SET version=version+1 WHERE id=1;
END;
--> statement-breakpoint
CREATE TRIGGER asset_catalog_revision_update AFTER UPDATE OF key,object_key,bytes,mime ON assets
WHEN old.key IS NOT new.key OR old.object_key IS NOT new.object_key
  OR old.bytes IS NOT new.bytes OR old.mime IS NOT new.mime
BEGIN
  UPDATE asset_catalog_revision SET version=version+1 WHERE id=1;
END;
