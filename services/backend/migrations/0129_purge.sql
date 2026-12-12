ALTER TABLE student_notebook_usage ADD COLUMN purged INTEGER NOT NULL DEFAULT 0;

CREATE TRIGGER IF NOT EXISTS student_notebook_purged
AFTER DELETE ON student_notebook
WHEN OLD.deleted = 1
BEGIN
    UPDATE student_notebook_usage
    SET purged = max(purged, OLD.seq)
    WHERE student_id = OLD.student_id;
END;
