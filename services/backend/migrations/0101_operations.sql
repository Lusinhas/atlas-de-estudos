CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT NOT NULL,
    username TEXT NOT NULL,
    password_hash TEXT,
    disabled INTEGER NOT NULL DEFAULT false,
    last_login_at TEXT,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (username)
);

CREATE TABLE IF NOT EXISTS admin_sessions (
    id TEXT NOT NULL,
    admin_id TEXT NOT NULL,
    token_hash TEXT NOT NULL,
    csrf_hash TEXT NOT NULL,
    ip TEXT,
    user_agent TEXT,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    last_used_at TEXT NOT NULL,
    revoked_at TEXT,
    PRIMARY KEY (id),
    UNIQUE (token_hash),
    FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS admin_login_limits (
    actor TEXT NOT NULL,
    window_start INTEGER NOT NULL,
    attempts INTEGER NOT NULL,
    PRIMARY KEY (actor)
);

CREATE TABLE IF NOT EXISTS admin_audit_log (
    id TEXT NOT NULL,
    admin_id TEXT,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT,
    metadata TEXT NOT NULL,
    ip TEXT,
    request_id TEXT,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS vaults (
    id TEXT NOT NULL,
    auth_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    deleted_at TEXT,
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS vault_devices (
    vault_id TEXT NOT NULL,
    device_id TEXT NOT NULL,
    name TEXT NOT NULL,
    platform TEXT,
    last_seen_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (vault_id, device_id),
    FOREIGN KEY (vault_id) REFERENCES vaults(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS vault_records (
    vault_id TEXT NOT NULL,
    collection TEXT NOT NULL,
    record_id TEXT NOT NULL,
    ciphertext TEXT NOT NULL,
    iv TEXT NOT NULL,
    version INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    device_id TEXT NOT NULL,
    server_updated_at TEXT NOT NULL,
    PRIMARY KEY (vault_id, collection, record_id),
    FOREIGN KEY (vault_id) REFERENCES vaults(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS editorial_revisions (
    resource TEXT NOT NULL,
    id TEXT NOT NULL,
    revision TEXT NOT NULL,
    PRIMARY KEY (resource, id)
);

CREATE TABLE IF NOT EXISTS simulation_versions (
    question_id TEXT NOT NULL,
    version TEXT NOT NULL,
    PRIMARY KEY (question_id),
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS asset_catalog_revision (
    id INTEGER,
    version INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS asset_generations (
    sequence INTEGER,
    key TEXT NOT NULL,
    location TEXT NOT NULL,
    retired TEXT,
    asset_id TEXT NOT NULL,
    cleaners INTEGER NOT NULL DEFAULT 0,
    cleanup_at INTEGER NOT NULL DEFAULT 0,
    cleanup_uncertain INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (sequence),
    UNIQUE (location)
);

CREATE TABLE IF NOT EXISTS asset_uploads (
    location TEXT NOT NULL,
    key TEXT NOT NULL,
    abandoned INTEGER NOT NULL DEFAULT 0,
    next_check_at INTEGER NOT NULL,
    PRIMARY KEY (location)
);

CREATE TABLE IF NOT EXISTS export_revision (
    id INTEGER,
    generation TEXT NOT NULL,
    version INTEGER NOT NULL,
    PRIMARY KEY (id)
);
