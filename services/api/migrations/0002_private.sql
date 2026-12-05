CREATE TABLE IF NOT EXISTS "admin_audit_log" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "admin_id" TEXT,
    "action" TEXT NOT NULL,
    "resource_type" TEXT NOT NULL,
    "resource_id" TEXT,
    "metadata" TEXT NOT NULL,
    "ip" TEXT,
    "request_id" TEXT,
    "created_at" TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS "admin_audit_created_idx"
    ON "admin_audit_log" ("created_at");

CREATE TABLE IF NOT EXISTS "admin_sessions" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "admin_id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "csrf_hash" TEXT NOT NULL,
    "ip" TEXT,
    "user_agent" TEXT,
    "created_at" TEXT NOT NULL,
    "expires_at" TEXT NOT NULL,
    "last_used_at" TEXT NOT NULL,
    "revoked_at" TEXT
);

CREATE INDEX IF NOT EXISTS "admin_sessions_expires_idx"
    ON "admin_sessions" ("expires_at");

CREATE INDEX IF NOT EXISTS "admin_sessions_admin_idx"
    ON "admin_sessions" ("admin_id");

CREATE UNIQUE INDEX IF NOT EXISTS "admin_sessions_token_hash_unique"
    ON "admin_sessions" ("token_hash");

CREATE TABLE IF NOT EXISTS "admin_users" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "username" TEXT NOT NULL,
    "password_hash" TEXT,
    "disabled" INTEGER NOT NULL DEFAULT false,
    "last_login_at" TEXT,
    "created_at" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "admin_users_username_unique"
    ON "admin_users" ("username");

CREATE TABLE IF NOT EXISTS "asset_catalog_revision" (
    "id" INTEGER PRIMARY KEY,
    "version" INTEGER NOT NULL DEFAULT 0,
    CHECK (id = 1)
);

CREATE TABLE IF NOT EXISTS "asset_generations" (
    "sequence" INTEGER PRIMARY KEY,
    "key" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "retired" TEXT,
    "asset_id" TEXT NOT NULL,
    "cleaners" INTEGER NOT NULL DEFAULT 0,
    "cleanup_at" INTEGER NOT NULL DEFAULT 0,
    "cleanup_uncertain" INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS "asset_generations_asset_idx"
    ON "asset_generations" ("asset_id");

CREATE INDEX IF NOT EXISTS "asset_generations_cleanup_idx"
    ON "asset_generations" ("cleanup_at", "sequence")
    WHERE retired IS NOT NULL;

CREATE INDEX IF NOT EXISTS "asset_generations_retired_idx"
    ON "asset_generations" ("asset_id")
    WHERE retired IS NOT NULL;

CREATE INDEX IF NOT EXISTS "asset_generations_key_idx"
    ON "asset_generations" ("key", "sequence" DESC);

CREATE UNIQUE INDEX IF NOT EXISTS "asset_generations_location_unique"
    ON "asset_generations" ("location");

CREATE TABLE IF NOT EXISTS "asset_uploads" (
    "location" TEXT PRIMARY KEY NOT NULL,
    "key" TEXT NOT NULL,
    "abandoned" INTEGER NOT NULL DEFAULT 0,
    "next_check_at" INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS "asset_uploads_check_idx"
    ON "asset_uploads" ("next_check_at", "location");

CREATE TABLE IF NOT EXISTS "export_revision" (
    "id" INTEGER PRIMARY KEY,
    "generation" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    CHECK (id = 1)
);

CREATE TABLE IF NOT EXISTS "vault_devices" (
    "vault_id" TEXT NOT NULL,
    "device_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "platform" TEXT,
    "last_seen_at" TEXT NOT NULL,
    "created_at" TEXT NOT NULL,
    PRIMARY KEY ("vault_id", "device_id")
);

CREATE INDEX IF NOT EXISTS "vault_devices_last_seen_idx"
    ON "vault_devices" ("vault_id", "last_seen_at");

CREATE TABLE IF NOT EXISTS "vault_records" (
    "vault_id" TEXT NOT NULL,
    "collection" TEXT NOT NULL,
    "record_id" TEXT NOT NULL,
    "ciphertext" TEXT NOT NULL,
    "iv" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "updated_at" TEXT NOT NULL,
    "deleted_at" TEXT,
    "device_id" TEXT NOT NULL,
    "server_updated_at" TEXT NOT NULL,
    PRIMARY KEY ("vault_id", "collection", "record_id")
);

CREATE INDEX IF NOT EXISTS "vault_records_cursor_idx"
    ON "vault_records" ("vault_id", "server_updated_at", "record_id", "collection");

CREATE TABLE IF NOT EXISTS "vaults" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "auth_hash" TEXT NOT NULL,
    "created_at" TEXT NOT NULL,
    "last_seen_at" TEXT NOT NULL,
    "deleted_at" TEXT
);
