CREATE VIEW atlas_answer_key AS
SELECT q.id, q.source_key sourceKey, q.answer
FROM questions q
WHERE q.kind='objetiva'
    AND json_extract(q.metadata,'$.transcription.status')='verified'
    AND NOT coalesce(json_extract(q.metadata,'$.annulled'),0)
    AND NOT coalesce(json_extract(q.metadata,'$.transcription.annulled'),0)
    AND NOT coalesce(json_extract(q.metadata,'$.keyDisputed'),0)
    AND NOT coalesce(json_extract(q.metadata,'$.transcription.keyDisputed'),0)
    AND (SELECT count(*) FROM question_choices c WHERE c.question_id=q.id)>=2
    AND EXISTS (
        SELECT 1 FROM question_choices c WHERE c.question_id=q.id AND c.letter=q.answer
    );

DROP VIEW atlas_simulation;
CREATE VIEW atlas_simulation AS
SELECT q.id, v.version revision, q.number, e.year, i.short_name board,
    s.name subject, s.slug subjectSlug, i.slug _board, k.answer _answer
FROM atlas_answer_key k JOIN questions q ON q.id=k.id
JOIN simulation_versions v ON v.question_id=q.id JOIN exams e ON e.id=q.exam_id
JOIN institutions i ON i.id=e.institution_id LEFT JOIN subjects s ON s.id=q.subject_id;
