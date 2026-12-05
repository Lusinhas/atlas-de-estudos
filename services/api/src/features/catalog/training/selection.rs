pub(super) const REVIEWABLE: &str="q.has_solution=1 AND (q.source_key IS NULL OR q.source_key NOT IN (SELECT key FROM protected))
    AND (json_array_length(sol.steps)>0 OR json_array_length(sol.parts)>0 OR length(trim(sol.why))>0)
    AND NOT EXISTS(SELECT 1 FROM question_choices d WHERE d.question_id=q.id GROUP BY d.content,d.asset_id HAVING count(*)>1)";
pub(super) const PROTECTED: &str = "protected(key) AS MATERIALIZED (
    SELECT DISTINCT entry.value->>'$.sourceKey' FROM lesson_studies s
    CROSS JOIN json_each(s.document,'$.assessment') entry
    WHERE entry.value->>'$.sourceKey' IS NOT NULL)";
