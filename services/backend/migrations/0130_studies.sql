CREATE VIEW IF NOT EXISTS atlas_lesson_study AS
SELECT l.id AS lessonId, s.source_key AS studyKey, s.document
FROM lessons l
JOIN lesson_studies s ON s.source_key = coalesce(
    (
        SELECT k.source_key
        FROM lesson_studies k
        WHERE k.source_key = l.source_key
    ),
    l.slug
);

DROP VIEW IF EXISTS atlas_offline;

CREATE VIEW atlas_offline AS
SELECT l.id, l.title, l.courseSlug, l.urlSlug, l.readingMinutes,
    s.document AS _study
FROM atlas_lesson l
JOIN atlas_lesson_study s ON s.lessonId = l.id
WHERE json_extract(s.document, '$.bankExamplesRevised') = 1
    AND json_array_length(s.document, '$.bankExamples') = 5
    AND 5 = (
        SELECT count(DISTINCT q.id)
        FROM json_each(s.document, '$.bankExamples') x
        JOIN atlas_question q ON q.id = json_extract(x.value, '$.questionId')
        WHERE q._visible AND q."#hasSolution"
    );
