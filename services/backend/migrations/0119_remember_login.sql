ALTER TABLE student_sessions ADD COLUMN remember_me INTEGER NOT NULL DEFAULT 0
    CHECK (remember_me IN (0, 1));
