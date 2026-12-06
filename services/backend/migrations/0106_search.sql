CREATE VIRTUAL TABLE IF NOT EXISTS lessons_terms USING fts5(terms);

INSERT INTO lessons_terms(rowid,terms) SELECT rowid, title || ' ' || coalesce(subtitle,'') || ' ' || search_text FROM lessons;

CREATE TRIGGER IF NOT EXISTS atlas_find_lessons_insert
AFTER INSERT ON lessons BEGIN
    INSERT INTO lessons_terms(rowid,terms) VALUES (new.rowid, new.title || ' ' || coalesce(new.subtitle,'') || ' ' || new.search_text);
END;

CREATE TRIGGER IF NOT EXISTS atlas_find_lessons_update
AFTER UPDATE ON lessons BEGIN
    DELETE FROM lessons_terms WHERE rowid=old.rowid;
    INSERT INTO lessons_terms(rowid,terms) VALUES (new.rowid, new.title || ' ' || coalesce(new.subtitle,'') || ' ' || new.search_text);
END;

CREATE TRIGGER IF NOT EXISTS atlas_find_lessons_delete
AFTER DELETE ON lessons BEGIN
    DELETE FROM lessons_terms WHERE rowid=old.rowid;
END;

CREATE VIRTUAL TABLE IF NOT EXISTS questions_terms USING fts5(terms);

INSERT INTO questions_terms(rowid,terms) SELECT rowid, statement_text || ' ' || coalesce(code,'') FROM questions;

CREATE TRIGGER IF NOT EXISTS atlas_find_questions_insert
AFTER INSERT ON questions BEGIN
    INSERT INTO questions_terms(rowid,terms) VALUES (new.rowid, new.statement_text || ' ' || coalesce(new.code,''));
END;

CREATE TRIGGER IF NOT EXISTS atlas_find_questions_update
AFTER UPDATE ON questions BEGIN
    DELETE FROM questions_terms WHERE rowid=old.rowid;
    INSERT INTO questions_terms(rowid,terms) VALUES (new.rowid, new.statement_text || ' ' || coalesce(new.code,''));
END;

CREATE TRIGGER IF NOT EXISTS atlas_find_questions_delete
AFTER DELETE ON questions BEGIN
    DELETE FROM questions_terms WHERE rowid=old.rowid;
END;

CREATE VIRTUAL TABLE IF NOT EXISTS essay_prompts_terms USING fts5(terms);

INSERT INTO essay_prompts_terms(rowid,terms) SELECT rowid, title || ' ' || coalesce(theme,'') FROM essay_prompts;

CREATE TRIGGER IF NOT EXISTS atlas_find_essay_prompts_insert
AFTER INSERT ON essay_prompts BEGIN
    INSERT INTO essay_prompts_terms(rowid,terms) VALUES (new.rowid, new.title || ' ' || coalesce(new.theme,''));
END;

CREATE TRIGGER IF NOT EXISTS atlas_find_essay_prompts_update
AFTER UPDATE ON essay_prompts BEGIN
    DELETE FROM essay_prompts_terms WHERE rowid=old.rowid;
    INSERT INTO essay_prompts_terms(rowid,terms) VALUES (new.rowid, new.title || ' ' || coalesce(new.theme,''));
END;

CREATE TRIGGER IF NOT EXISTS atlas_find_essay_prompts_delete
AFTER DELETE ON essay_prompts BEGIN
    DELETE FROM essay_prompts_terms WHERE rowid=old.rowid;
END;
