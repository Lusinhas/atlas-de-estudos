CREATE TABLE IF NOT EXISTS simulation_versions (
    question_id TEXT PRIMARY KEY NOT NULL,
    version TEXT NOT NULL
);

CREATE TRIGGER IF NOT EXISTS sim_question_created AFTER INSERT ON questions BEGIN
    INSERT OR REPLACE INTO simulation_versions VALUES (NEW.id, lower(hex(randomblob(16))));
END;

CREATE TRIGGER IF NOT EXISTS sim_question_changed
AFTER UPDATE OF answer, statement, context, metadata, kind, exam_id, number ON questions BEGIN
    INSERT OR REPLACE INTO simulation_versions VALUES (NEW.id, lower(hex(randomblob(16))));
END;

CREATE TRIGGER IF NOT EXISTS sim_question_removed AFTER DELETE ON questions BEGIN
    DELETE FROM simulation_versions WHERE question_id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS sim_choice_created AFTER INSERT ON question_choices BEGIN
    INSERT OR REPLACE INTO simulation_versions VALUES (NEW.question_id, lower(hex(randomblob(16))));
END;

CREATE TRIGGER IF NOT EXISTS sim_choice_changed AFTER UPDATE ON question_choices BEGIN
    INSERT OR REPLACE INTO simulation_versions VALUES (OLD.question_id, lower(hex(randomblob(16))));
    INSERT OR REPLACE INTO simulation_versions
        SELECT NEW.question_id, lower(hex(randomblob(16)))
        WHERE NEW.question_id IS NOT OLD.question_id;
END;

CREATE TRIGGER IF NOT EXISTS sim_choice_removed AFTER DELETE ON question_choices BEGIN
    INSERT OR REPLACE INTO simulation_versions
        SELECT OLD.question_id, lower(hex(randomblob(16)))
        WHERE EXISTS (SELECT 1 FROM questions WHERE id = OLD.question_id);
END;
