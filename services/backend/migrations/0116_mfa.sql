CREATE TABLE student_totp (
    student_id TEXT PRIMARY KEY NOT NULL REFERENCES student_users(id) ON DELETE CASCADE,
    encrypted_secret TEXT NOT NULL,
    last_tick INTEGER NOT NULL
);

CREATE TABLE student_passkeys (
    id TEXT PRIMARY KEY NOT NULL,
    student_id TEXT NOT NULL REFERENCES student_users(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    credential TEXT NOT NULL CHECK (json_valid(credential)),
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX student_passkeys_owner ON student_passkeys(student_id, created_at, id);

CREATE TABLE student_mfa_challenges (
    token_hash TEXT NOT NULL REFERENCES student_sessions(token_hash) ON UPDATE CASCADE ON DELETE CASCADE,
    student_id TEXT NOT NULL REFERENCES student_users(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL CHECK (purpose IN ('totp-enroll','passkey-enroll','passkey-confirm','passkey-login')),
    origin TEXT NOT NULL,
    payload TEXT NOT NULL CHECK (json_valid(payload)),
    expires_at INTEGER NOT NULL,
    PRIMARY KEY (token_hash, purpose)
);

CREATE TABLE student_mfa_attempts (
    student_id TEXT PRIMARY KEY NOT NULL REFERENCES student_users(id) ON DELETE CASCADE,
    window INTEGER NOT NULL,
    attempts INTEGER NOT NULL
);
