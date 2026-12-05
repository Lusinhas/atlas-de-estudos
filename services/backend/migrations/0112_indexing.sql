DROP TRIGGER atlas_find_questions_update;
CREATE TRIGGER atlas_find_questions_update
AFTER UPDATE ON questions
WHEN old.rowid IS NOT new.rowid
    OR old.statement_text IS NOT new.statement_text
    OR old.code IS NOT new.code
BEGIN
    DELETE FROM questions_terms WHERE rowid=old.rowid;
    INSERT INTO questions_terms(rowid,terms)
    VALUES (new.rowid, new.statement_text || ' ' || coalesce(new.code,''));
END;

DROP TRIGGER atlas_find_lessons_update;
CREATE TRIGGER atlas_find_lessons_update
AFTER UPDATE ON lessons
WHEN old.rowid IS NOT new.rowid
    OR old.title IS NOT new.title
    OR old.subtitle IS NOT new.subtitle
    OR old.search_text IS NOT new.search_text
BEGIN
    DELETE FROM lessons_terms WHERE rowid=old.rowid;
    INSERT INTO lessons_terms(rowid,terms)
    VALUES (new.rowid, new.title || ' ' || coalesce(new.subtitle,'') ||
        ' ' || new.search_text);
END;

DROP TRIGGER atlas_find_essay_prompts_update;
CREATE TRIGGER atlas_find_essay_prompts_update
AFTER UPDATE ON essay_prompts
WHEN old.rowid IS NOT new.rowid
    OR old.title IS NOT new.title
    OR old.theme IS NOT new.theme
BEGIN
    DELETE FROM essay_prompts_terms WHERE rowid=old.rowid;
    INSERT INTO essay_prompts_terms(rowid,terms)
    VALUES (new.rowid, new.title || ' ' || coalesce(new.theme,''));
END;
