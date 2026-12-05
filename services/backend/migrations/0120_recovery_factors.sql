CREATE TABLE student_reset_passkeys (
    token_hash TEXT PRIMARY KEY REFERENCES student_password_resets(token_hash) ON DELETE CASCADE,
    student_id TEXT NOT NULL REFERENCES student_users(id) ON DELETE CASCADE,
    origin TEXT NOT NULL,
    challenge TEXT NOT NULL,
    expires_at INTEGER NOT NULL
);

CREATE TRIGGER student_reset_totp_added
AFTER INSERT ON student_totp
BEGIN
    DELETE FROM student_password_resets WHERE student_id = NEW.student_id;
END;

CREATE TRIGGER student_reset_totp_removed
AFTER DELETE ON student_totp
BEGIN
    DELETE FROM student_password_resets WHERE student_id = OLD.student_id;
END;

CREATE TRIGGER student_reset_passkey_added
AFTER INSERT ON student_passkeys
BEGIN
    DELETE FROM student_password_resets WHERE student_id = NEW.student_id;
END;

CREATE TRIGGER student_reset_passkey_removed
AFTER DELETE ON student_passkeys
BEGIN
    DELETE FROM student_password_resets WHERE student_id = OLD.student_id;
END;
