CREATE TABLE IF NOT EXISTS student_notebook (
    student_id TEXT NOT NULL REFERENCES student_users(id) ON DELETE CASCADE,
    record_id TEXT NOT NULL CHECK(length(record_id) BETWEEN 1 AND 512),
    collection TEXT NOT NULL CHECK(length(collection) BETWEEN 1 AND 64),
    payload TEXT,
    size INTEGER NOT NULL DEFAULT 0 CHECK(size >= 0),
    version INTEGER NOT NULL CHECK(version >= 1),
    seq INTEGER NOT NULL CHECK(seq >= 1),
    updated_at INTEGER NOT NULL,
    deleted INTEGER NOT NULL DEFAULT 0 CHECK(deleted IN (0,1)),
    PRIMARY KEY (student_id, record_id),
    CHECK((deleted = 1) = (payload IS NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS student_notebook_changes
    ON student_notebook(student_id, seq);

CREATE INDEX IF NOT EXISTS student_notebook_tombstones
    ON student_notebook(updated_at) WHERE deleted = 1;

CREATE TABLE IF NOT EXISTS student_notebook_usage (
    student_id TEXT PRIMARY KEY NOT NULL
        REFERENCES student_users(id) ON DELETE CASCADE,
    seq INTEGER NOT NULL DEFAULT 0,
    bytes INTEGER NOT NULL DEFAULT 0,
    records INTEGER NOT NULL DEFAULT 0,
    rows INTEGER NOT NULL DEFAULT 0
);

CREATE TRIGGER IF NOT EXISTS student_notebook_added
AFTER INSERT ON student_notebook
BEGIN
    UPDATE student_notebook_usage
    SET bytes = bytes + NEW.size,
        records = records + 1 - NEW.deleted,
        rows = rows + 1
    WHERE student_id = NEW.student_id;
END;

CREATE TRIGGER IF NOT EXISTS student_notebook_changed
AFTER UPDATE ON student_notebook
BEGIN
    UPDATE student_notebook_usage
    SET bytes = bytes + NEW.size - OLD.size,
        records = records + OLD.deleted - NEW.deleted
    WHERE student_id = NEW.student_id;
END;

CREATE TRIGGER IF NOT EXISTS student_notebook_removed
AFTER DELETE ON student_notebook
BEGIN
    UPDATE student_notebook_usage
    SET bytes = bytes - OLD.size,
        records = records - 1 + OLD.deleted,
        rows = rows - 1
    WHERE student_id = OLD.student_id;
END;
