CREATE TABLE IF NOT EXISTS student_settings (
    id INTEGER PRIMARY KEY CHECK(id = 1),
    access_required INTEGER NOT NULL DEFAULT 1 CHECK(access_required IN (0,1)),
    registration_open INTEGER NOT NULL DEFAULT 0 CHECK(registration_open IN (0,1)),
    email_verification_required INTEGER NOT NULL DEFAULT 0
        CHECK(email_verification_required IN (0,1))
);

INSERT OR IGNORE INTO student_settings (id) VALUES (1);

CREATE TABLE IF NOT EXISTS student_users (
    id TEXT NOT NULL PRIMARY KEY,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL,
    email_verified INTEGER NOT NULL DEFAULT 0 CHECK(email_verified IN (0,1)),
    disabled INTEGER NOT NULL DEFAULT 0 CHECK(disabled IN (0,1)),
    created_at INTEGER NOT NULL DEFAULT(unixepoch())
);

CREATE TABLE IF NOT EXISTS student_sessions (
    token_hash TEXT NOT NULL PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES student_users(id) ON DELETE CASCADE,
    level TEXT NOT NULL CHECK(level IN ('pending','full')),
    expires_at INTEGER NOT NULL,
    mfa_verified_at INTEGER
);

CREATE INDEX IF NOT EXISTS student_sessions_student ON student_sessions(student_id);
CREATE INDEX IF NOT EXISTS student_sessions_expiry ON student_sessions(expires_at);

CREATE TABLE IF NOT EXISTS student_verifications (
    token_hash TEXT NOT NULL PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES student_users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS student_verifications_student ON student_verifications(student_id);
CREATE INDEX IF NOT EXISTS student_verifications_expiry ON student_verifications(expires_at);

CREATE TRIGGER IF NOT EXISTS student_verifications_consume
AFTER UPDATE OF email_verified ON student_users
WHEN OLD.email_verified = 0 AND NEW.email_verified = 1
BEGIN
    DELETE FROM student_verifications WHERE student_id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS student_sessions_disable
AFTER UPDATE OF disabled ON student_users
WHEN NEW.disabled = 1
BEGIN
    DELETE FROM student_sessions WHERE student_id = NEW.id;
    DELETE FROM student_verifications WHERE student_id = NEW.id;
END;
