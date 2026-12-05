CREATE TABLE student_password_resets (
    token_hash TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES student_users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
);

CREATE INDEX student_password_resets_owner ON student_password_resets(student_id);
CREATE INDEX student_password_resets_expiry ON student_password_resets(expires_at);

CREATE TRIGGER student_password_reset_invalidate
AFTER UPDATE OF password_hash, email, email_verified, disabled, role ON student_users
WHEN OLD.password_hash IS NOT NEW.password_hash OR OLD.email IS NOT NEW.email
    OR OLD.email_verified IS NOT NEW.email_verified OR OLD.disabled IS NOT NEW.disabled
    OR OLD.role IS NOT NEW.role
BEGIN
    DELETE FROM student_password_resets WHERE student_id = NEW.id;
END;

CREATE TRIGGER student_password_replacement_revoke
AFTER UPDATE OF password_hash ON student_users
WHEN OLD.password_hash IS NOT NEW.password_hash
BEGIN
    DELETE FROM student_sessions WHERE student_id = NEW.id;
    DELETE FROM student_mfa_challenges WHERE student_id = NEW.id;
END;
