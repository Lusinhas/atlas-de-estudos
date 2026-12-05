CREATE TABLE IF NOT EXISTS editorial_revisions (
    resource TEXT NOT NULL,
    id TEXT NOT NULL,
    revision TEXT NOT NULL,
    PRIMARY KEY (resource,id)
);

CREATE TRIGGER IF NOT EXISTS editorial_questions_insert AFTER INSERT ON questions BEGIN
    INSERT INTO editorial_revisions(resource,id,revision) VALUES('questions',new.id,lower(hex(randomblob(16))))
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_questions_update AFTER UPDATE ON questions BEGIN
    INSERT INTO editorial_revisions(resource,id,revision) VALUES('questions',new.id,lower(hex(randomblob(16))))
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_questions_delete AFTER DELETE ON questions BEGIN
    DELETE FROM editorial_revisions WHERE resource='questions' AND id=old.id;
END;

CREATE TRIGGER IF NOT EXISTS editorial_lessons_insert AFTER INSERT ON lessons BEGIN
    INSERT INTO editorial_revisions(resource,id,revision) VALUES('lessons',new.id,lower(hex(randomblob(16))))
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_lessons_update AFTER UPDATE ON lessons BEGIN
    INSERT INTO editorial_revisions(resource,id,revision) VALUES('lessons',new.id,lower(hex(randomblob(16))))
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_lessons_delete AFTER DELETE ON lessons BEGIN
    DELETE FROM editorial_revisions WHERE resource='lessons' AND id=old.id;
END;

CREATE TRIGGER IF NOT EXISTS editorial_exams_insert AFTER INSERT ON exams BEGIN
    INSERT INTO editorial_revisions(resource,id,revision) VALUES('exams',new.id,lower(hex(randomblob(16))))
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_exams_update AFTER UPDATE ON exams BEGIN
    INSERT INTO editorial_revisions(resource,id,revision) VALUES('exams',new.id,lower(hex(randomblob(16))))
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_exams_delete AFTER DELETE ON exams BEGIN
    DELETE FROM editorial_revisions WHERE resource='exams' AND id=old.id;
END;

CREATE TRIGGER IF NOT EXISTS editorial_essays_insert AFTER INSERT ON essay_prompts BEGIN
    INSERT INTO editorial_revisions(resource,id,revision) VALUES('essays',new.id,lower(hex(randomblob(16))))
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_essays_update AFTER UPDATE ON essay_prompts BEGIN
    INSERT INTO editorial_revisions(resource,id,revision) VALUES('essays',new.id,lower(hex(randomblob(16))))
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_essays_delete AFTER DELETE ON essay_prompts BEGIN
    DELETE FROM editorial_revisions WHERE resource='essays' AND id=old.id;
END;

CREATE TRIGGER IF NOT EXISTS editorial_choices_insert AFTER INSERT ON question_choices BEGIN
    INSERT INTO editorial_revisions(resource,id,revision)
    SELECT 'questions',new.question_id,lower(hex(randomblob(16)))
    WHERE EXISTS(SELECT 1 FROM questions WHERE id=new.question_id)
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_choices_update AFTER UPDATE ON question_choices BEGIN
    INSERT INTO editorial_revisions(resource,id,revision)
    SELECT 'questions',new.question_id,lower(hex(randomblob(16)))
    WHERE EXISTS(SELECT 1 FROM questions WHERE id=new.question_id)
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_choices_delete AFTER DELETE ON question_choices BEGIN
    INSERT INTO editorial_revisions(resource,id,revision)
    SELECT 'questions',old.question_id,lower(hex(randomblob(16)))
    WHERE EXISTS(SELECT 1 FROM questions WHERE id=old.question_id)
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;
