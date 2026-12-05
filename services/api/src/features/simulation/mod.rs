pub(crate) use grading::grade;
pub(crate) use paper::{draw, read};

#[cfg(test)]
pub(crate) use grading::valid_submission;

mod grading;
mod paper;

const MAX_ITEMS: u32 = 60;
const VERSION: &str = "coalesce(v.version,'initial')";
const RESERVED: &str = "reserved AS MATERIALIZED (
    SELECT DISTINCT a.value->>'$.sourceKey' AS key
    FROM lesson_studies st,json_each(st.document,'$.assessment') a
    WHERE a.value->>'$.sourceKey' IS NOT NULL)";
const ELIGIBLE: &str = "
    q.kind = 'objetiva' AND length(upper(trim(q.answer))) = 1
    AND coalesce(q.metadata ->> '$.keyDisputed',0) = 0
    AND coalesce(q.metadata ->> '$.transcription.keyDisputed',0) = 0
    AND coalesce(q.metadata ->> '$.annulled',0) = 0
    AND coalesce(q.metadata ->> '$.transcription.annulled',0) = 0
    AND EXISTS (SELECT 1 FROM question_choices c
                WHERE c.question_id=q.id AND c.letter=upper(trim(q.answer)))
    AND EXISTS (SELECT 1 FROM question_choices c
                WHERE c.question_id=q.id AND c.letter<>upper(trim(q.answer)))
    AND (q.source_key IS NULL OR q.source_key NOT IN (SELECT key FROM reserved))";
