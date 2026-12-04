import { languageParent } from "./parent";

export type ExamScope = string[] | { variant: string };

const nativeCount = "(SELECT count(*) FROM student_questions q WHERE q.exam_id=e.id)";
const parentForRow = languageParent("e.id");
const selectedParent = languageParent("(SELECT id FROM selected)");

const commonSlots = `NOT EXISTS (SELECT 1 FROM questions own
    WHERE own.exam_id=p.variant AND own.number=q.number)`;

export const bookletCount = `(${nativeCount} +
  CASE WHEN json_type(e.metadata,'$.relatedExamSourceKey')='text' THEN
    (SELECT count(*) FROM (${parentForRow}) p
     CROSS JOIN student_questions q ON q.exam_id=p.id WHERE ${commonSlots})
  ELSE 0 END)`;

export const visibleQuestions = `WITH selected AS MATERIALIZED (
    SELECT id FROM exams WHERE id=?
  ), parent AS MATERIALIZED (${selectedParent}), shared AS (
    SELECT q.id,p.variant AS exam,q.number AS original,q.code,
      coalesce(p.numbers->>('$."'||q.number||'"'),q.number) AS number,
      CASE WHEN p.pages IS NULL THEN q.source_url ELSE p.source END AS source,
      q.page,p.pages
    FROM parent p CROSS JOIN student_questions q ON q.exam_id=p.id
    WHERE ${commonSlots}
  )
  SELECT q.id,q.exam_id AS exam,q.number,q.code,q.source_url AS source,q.page
    FROM student_questions q WHERE q.exam_id=(SELECT id FROM selected)
  UNION ALL
  SELECT id,exam,number,
    CASE WHEN code=cast(original AS text) THEN cast(number AS text) ELSE code END AS code,
    source,
    CASE WHEN pages IS NULL THEN page ELSE pages->>(number-1) END AS page
    FROM shared`;
