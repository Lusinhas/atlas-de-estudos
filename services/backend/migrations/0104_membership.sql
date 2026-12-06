CREATE VIEW IF NOT EXISTS atlas_membership AS
SELECT q.id AS questionId,q.exam_id AS examId,q.number,q.code,q.page,q.answer
FROM questions q
UNION ALL
SELECT q.id,e.id,
    coalesce(json_extract(o.value,'$.number'),q.number),
    coalesce(json_extract(o.value,'$.code'),q.code),
    coalesce(json_extract(o.value,'$.page'),q.page),
    coalesce(json_extract(o.value,'$.answer'),q.answer)
FROM questions q JOIN json_each(q.metadata,'$.occurrences') o
JOIN exams e ON e.source_key=json_extract(o.value,'$.examSourceKey')
WHERE e.id<>q.exam_id GROUP BY q.id,e.id
UNION ALL
SELECT q.id,e.id,q.number,q.code,q.page,q.answer
FROM exams e JOIN exams base ON base.source_key=json_extract(e.metadata,'$.relatedExamSourceKey')
JOIN questions q ON q.exam_id=base.id
WHERE q.exam_id<>e.id AND q.number IN (
    SELECT value FROM json_each(e.metadata,'$.includedNumbers')
) AND NOT EXISTS (
    SELECT 1 FROM json_each(q.metadata,'$.occurrences') o
    WHERE json_extract(o.value,'$.examSourceKey')=e.source_key
);
