ALTER TABLE student_users ADD COLUMN role TEXT NOT NULL DEFAULT 'student'
    CHECK (role IN ('student', 'editor', 'admin'));

CREATE INDEX IF NOT EXISTS student_users_role ON student_users(role, disabled);

CREATE TRIGGER IF NOT EXISTS student_roles_last_admin
BEFORE UPDATE OF role, disabled ON student_users
WHEN OLD.role = 'admin' AND OLD.disabled = 0
    AND (NEW.role <> 'admin' OR NEW.disabled = 1)
    AND NOT EXISTS (
        SELECT 1 FROM student_users
        WHERE role = 'admin' AND disabled = 0 AND id <> OLD.id
            AND (email_verified = 1 OR OLD.email_verified = 0 OR NOT EXISTS (
                SELECT 1 FROM student_settings
                WHERE id = 1 AND access_required = 1 AND email_verification_required = 1
            ))
    )
BEGIN
    SELECT RAISE(ABORT, 'LAST_ADMIN');
END;

CREATE TRIGGER IF NOT EXISTS student_roles_revoke
AFTER UPDATE OF role ON student_users
WHEN OLD.role <> NEW.role
BEGIN
    DELETE FROM student_sessions WHERE student_id = NEW.id;
END;
