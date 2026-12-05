CREATE VIEW IF NOT EXISTS atlas_simulation AS
SELECT q.id,v.version AS revision,q.number,e.year,i.short_name AS board,
    s.name AS subject,s.slug AS subjectSlug,i.slug AS _board,q.answer AS _answer
FROM questions q JOIN simulation_versions v ON v.question_id=q.id
JOIN exams e ON e.id=q.exam_id JOIN institutions i ON i.id=e.institution_id
LEFT JOIN subjects s ON s.id=q.subject_id
WHERE q.kind='objetiva' AND json_extract(q.metadata,'$.transcription.status')='verified'
    AND NOT coalesce(json_extract(q.metadata,'$.annulled'),0)
    AND NOT coalesce(json_extract(q.metadata,'$.keyDisputed'),0)
    AND (SELECT count(*) FROM question_choices c WHERE c.question_id=q.id)>=2
    AND EXISTS (SELECT 1 FROM question_choices c WHERE c.question_id=q.id
        AND c.letter=q.answer);

CREATE VIEW IF NOT EXISTS atlas_offline AS
SELECT l.id,l.title,l.courseSlug,l.urlSlug,l.readingMinutes,s.document AS _study
FROM atlas_lesson l JOIN lesson_studies s ON s.source_key IN (l.slug,l._source)
WHERE json_extract(s.document,'$.bankExamplesRevised')=1
    AND json_array_length(s.document,'$.bankExamples')=5
    AND 5=(
        SELECT count(DISTINCT q.id) FROM json_each(s.document,'$.bankExamples') x
        JOIN atlas_question q ON q.id=json_extract(x.value,'$.questionId')
        WHERE q._visible AND q."#hasSolution"
    );
