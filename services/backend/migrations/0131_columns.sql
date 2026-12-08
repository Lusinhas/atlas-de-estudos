ALTER TABLE questions ADD COLUMN verified INTEGER NOT NULL DEFAULT 0;

ALTER TABLE questions ADD COLUMN preview TEXT;

CREATE VIEW atlas_question_derived AS
SELECT
    q.id,
    coalesce(
        CASE
            WHEN json_valid(q.metadata) THEN q.metadata ->> '$.transcription.status'
        END = 'verified',
        0
    ) AS verified,
    substr(coalesce((
        SELECT group_concat(fragment, ' ') FROM (
            SELECT trim(CASE block.value ->> '$.type'
                WHEN 'paragraph' THEN CASE WHEN coalesce(block.value ->> '$.role', '')
                    <> 'note' THEN block.value ->> '$.text' END
                WHEN 'quote' THEN block.value ->> '$.text'
                WHEN 'callout' THEN block.value ->> '$.text'
                WHEN 'figure' THEN coalesce(
                    nullif(block.value ->> '$.asset.caption', ''),
                    block.value ->> '$.asset.alt'
                )
                WHEN 'table' THEN block.value ->> '$.caption'
                WHEN 'list' THEN (
                    SELECT group_concat(value, ' ')
                    FROM json_each(block.value, '$.items')
                    WHERE type = 'text'
                )
            END, char(9, 10, 11, 12, 13, 32, 160)) fragment
            FROM json_tree(q.statement) block
            WHERE block.type = 'object' AND fragment <> ''
            ORDER BY block.id
            LIMIT 4
        )
    ), nullif(trim(q.statement ->> '$[0].text'), ''), 'Questão ' || q.number), 1, 360)
        AS preview
FROM questions q;

UPDATE questions
SET verified = d.verified,
    preview = d.preview
FROM atlas_question_derived d
WHERE d.id = questions.id;

CREATE TRIGGER IF NOT EXISTS atlas_question_columns_insert
AFTER INSERT ON questions
BEGIN
    UPDATE questions
    SET verified = d.verified,
        preview = d.preview
    FROM atlas_question_derived d
    WHERE questions.id = NEW.id AND d.id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS atlas_question_columns_update
AFTER UPDATE OF statement, metadata, number ON questions
BEGIN
    UPDATE questions
    SET verified = d.verified,
        preview = d.preview
    FROM atlas_question_derived d
    WHERE questions.id = NEW.id
        AND d.id = NEW.id
        AND (questions.verified IS NOT d.verified OR questions.preview IS NOT d.preview);
END;

DROP VIEW atlas_question;

CREATE VIEW atlas_question AS
SELECT q.id, q.code, q.number, q.difficulty, q.kind, q.page, q.source_url AS sourceUrl,
    q.preview AS statementPreview,
    substr(q.statement_text, 1, 240) AS title,
    q.created_at AS createdAt, q.has_solution AS "#hasSolution",
    e._card AS "@exam", e."@institution" AS "@institution",
    s.card AS "@subject", t.card AS "@topic",
    q.exam_id AS _exam, e._source AS _examSource, e.year AS _year, e.phase AS _phase,
    e._board AS _board, s.area AS _area, s.slug AS _subject, t.slug AS _topic,
    q.source_key AS _source, q.metadata AS _metadata, q.statement_text AS _search,
    q.verified AS _visible,
    q.rowid AS _row, q.subject_id AS _subjectId, q.topic_id AS _topicId
FROM questions q
JOIN atlas_exam e ON e.id = q.exam_id
LEFT JOIN atlas_subject s ON s.id = q.subject_id
LEFT JOIN atlas_subject t ON t.id = q.topic_id;

DROP VIEW atlas_verified_question;

CREATE VIEW atlas_verified_question AS
SELECT id, exam_id, subject_id, kind, difficulty
FROM questions
WHERE verified;

DROP INDEX IF EXISTS questions_verified_exam_idx;

CREATE INDEX IF NOT EXISTS questions_verified_exam_idx
ON questions(exam_id, number, id)
WHERE verified;

DROP INDEX IF EXISTS atlas_question_facets;

CREATE INDEX IF NOT EXISTS atlas_question_facets
ON questions(subject_id, exam_id, kind, difficulty)
WHERE verified;

CREATE INDEX IF NOT EXISTS questions_verified_topic
ON questions(topic_id)
WHERE verified;

DROP VIEW atlas_answer_key;

CREATE VIEW atlas_answer_key AS
SELECT q.id, q.source_key sourceKey, q.answer
FROM questions q
WHERE q.kind = 'objetiva'
    AND q.verified
    AND NOT coalesce(json_extract(q.metadata, '$.annulled'), 0)
    AND NOT coalesce(json_extract(q.metadata, '$.transcription.annulled'), 0)
    AND NOT coalesce(json_extract(q.metadata, '$.keyDisputed'), 0)
    AND NOT coalesce(json_extract(q.metadata, '$.transcription.keyDisputed'), 0)
    AND (SELECT count(*) FROM question_choices c WHERE c.question_id = q.id) >= 2
    AND EXISTS (
        SELECT 1 FROM question_choices c WHERE c.question_id = q.id AND c.letter = q.answer
    );
