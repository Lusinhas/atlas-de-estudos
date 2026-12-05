CREATE INDEX IF NOT EXISTS atlas_question_facets
ON questions(subject_id, exam_id, kind, difficulty)
WHERE CASE
    WHEN json_valid(metadata) THEN metadata ->> '$.transcription.status'
END = 'verified';

DROP VIEW atlas_essay;

CREATE VIEW atlas_essay AS
SELECT
    p.id,
    p.slug,
    p.slug AS urlSlug,
    p.title,
    p.theme,
    p.year,
    p.source_url AS sourceUrl,
    p.cover_asset_id AS coverAssetId,
    i.card AS "@institution",
    (
        SELECT json_object('id', id, 'key', key, 'url', url, 'alt', alt)
        FROM atlas_asset
        WHERE id = p.cover_asset_id
    ) AS "@cover",
    CASE
        WHEN json_valid(p.metadata) THEN p.metadata ->> '$.transcription.status'
    END = 'verified' AS _visible,
    p.institution_id AS _institution
FROM essay_prompts p
LEFT JOIN atlas_institution i ON i.id = p.institution_id;

CREATE INDEX IF NOT EXISTS atlas_occurrences
ON questions(id)
WHERE CASE
    WHEN json_valid(metadata) THEN json_type(metadata, '$.occurrences')
END IS NOT NULL;

DROP VIEW atlas_membership;

CREATE VIEW atlas_extra_membership AS
SELECT
    q.id AS questionId,
    e.id AS examId,
    coalesce(json_extract(o.value, '$.number'), q.number) AS number,
    coalesce(json_extract(o.value, '$.code'), q.code) AS code,
    coalesce(json_extract(o.value, '$.page'), q.page) AS page,
    coalesce(json_extract(o.value, '$.answer'), q.answer) AS answer
FROM questions q
JOIN json_each(q.metadata, '$.occurrences') o
JOIN exams e ON e.source_key = json_extract(o.value, '$.examSourceKey')
WHERE e.id <> q.exam_id
    AND CASE
        WHEN json_valid(q.metadata) THEN json_type(q.metadata, '$.occurrences')
    END IS NOT NULL
GROUP BY q.id, e.id

UNION ALL

SELECT q.id, e.id, q.number, q.code, q.page, q.answer
FROM exams e
JOIN exams base ON base.source_key = json_extract(e.metadata, '$.relatedExamSourceKey')
JOIN questions q ON q.exam_id = base.id
WHERE q.exam_id <> e.id
    AND q.number IN (
        SELECT value
        FROM json_each(e.metadata, '$.includedNumbers')
    )
    AND NOT EXISTS (
        SELECT 1
        FROM json_each(q.metadata, '$.occurrences') o
        WHERE json_extract(o.value, '$.examSourceKey') = e.source_key
    );

CREATE VIEW atlas_membership AS
SELECT q.id AS questionId, q.exam_id AS examId, q.number, q.code, q.page, q.answer
FROM questions q

UNION ALL

SELECT *
FROM atlas_extra_membership;

DROP VIEW atlas_exam_inventory;

CREATE VIEW atlas_exam_inventory AS
SELECT
    e.*,
    coalesce((
        SELECT sum(
            (
                SELECT count(*)
                FROM atlas_verified_question
                WHERE exam_id = s.memberId
            ) + (
                SELECT count(*)
                FROM atlas_extra_membership m
                JOIN atlas_verified_question q ON q.id = m.questionId
                WHERE m.examId = s.memberId
            )
        )
        FROM atlas_booklet_source s
        WHERE s.examId = e.id
    ), 0) questionCount
FROM atlas_exam e;

CREATE INDEX IF NOT EXISTS atlas_essay_board_year
ON essay_prompts(institution_id, year DESC, slug)
WHERE CASE
    WHEN json_valid(metadata) THEN metadata ->> '$.transcription.status'
END = 'verified';

CREATE INDEX IF NOT EXISTS atlas_model_year
ON essay_models(year DESC, slug, id);

CREATE INDEX IF NOT EXISTS atlas_model_board_year
ON essay_models(institution_id, year DESC, slug, id);

CREATE INDEX IF NOT EXISTS atlas_repertoire_name
ON essay_repertoires(name, id);

DROP VIEW atlas_model;

CREATE VIEW atlas_model AS
SELECT
    id,
    slug,
    replace(slug, '--', '-') AS urlSlug,
    title,
    theme,
    year,
    board,
    genre,
    author,
    CAST(score AS REAL) AS score,
    CAST(max_score AS REAL) AS maxScore,
    source_url AS sourceUrl,
    criteria_url AS criteriaUrl,
    institution_id AS _institution
FROM essay_models;
