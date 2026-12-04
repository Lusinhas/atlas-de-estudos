ALTER TABLE assets ADD COLUMN object_key TEXT;
--> statement-breakpoint
CREATE TABLE asset_generations (
  sequence INTEGER PRIMARY KEY NOT NULL,
  key TEXT NOT NULL,
  location TEXT NOT NULL,
  retired TEXT,
  asset_id TEXT NOT NULL,
  cleaners INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE UNIQUE INDEX asset_generations_location_unique ON asset_generations (location);
--> statement-breakpoint
CREATE INDEX asset_generations_key_idx ON asset_generations (key, sequence DESC);
--> statement-breakpoint
CREATE INDEX asset_generations_retired_idx ON asset_generations (asset_id)
  WHERE retired IS NOT NULL;
--> statement-breakpoint
CREATE TRIGGER asset_removal_insert BEFORE INSERT ON assets
WHEN NEW.object_key IS NULL AND EXISTS (
  SELECT 1 FROM asset_generations WHERE key = NEW.key AND retired = NEW.key
)
BEGIN
  SELECT RAISE(ABORT, 'media removal in progress');
END;
--> statement-breakpoint
CREATE TRIGGER asset_removal_update BEFORE UPDATE OF object_key, key ON assets
WHEN NEW.object_key IS NULL AND EXISTS (
  SELECT 1 FROM asset_generations WHERE key = NEW.key AND retired = NEW.key
)
BEGIN
  SELECT RAISE(ABORT, 'media removal in progress');
END;
