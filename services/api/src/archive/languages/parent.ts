import { availableCount, declaredGaps } from "../coverage";
import { formats } from "./formats";

const total = "v.metadata->>'$.totalOriginal'";
const slots = "json_each(v.metadata,'$.includedNumbers')";
const sign = "f.value";

const complete = `SELECT count(*) FROM questions original
  WHERE original.exam_id=p.id
  HAVING count(*)=${availableCount("v")} AND count(DISTINCT original.number)=count(*)
    AND min(typeof(original.number)='integer')=1
    AND min(original.number)>=1 AND max(original.number)<=${total}`;

const replacements = `SELECT count(*) FROM questions native
  WHERE native.exam_id=v.id
  HAVING count(*)=json_array_length(v.metadata,'$.includedNumbers')
    AND count(*)>0 AND count(*)<${availableCount("v")}
    AND count(DISTINCT native.number)=count(*)
    AND min(native.number)>=1 AND max(native.number)<=${total}
    AND min(native.number IN (SELECT value FROM ${slots} WHERE type='integer'))=1`;

const registered = `v.source_key=${sign}->>'$.key' AND p.source_key=${sign}->>'$.parent'
  AND v.source_url=${sign}->>'$.url' AND p.source_url=${sign}->>'$.source'
  AND coalesce(json_array_length(v.metadata,'$.missingNumbers'),0)=0
  AND p.year=${sign}->>'$.year' AND ${total}=${sign}->>'$.total'
  AND p.phase=${sign}->>'$.phase' AND p.kind=${sign}->>'$.kind'
  AND p.institution_id=(SELECT id FROM institutions WHERE slug=${sign}->>'$.board')
  AND json_array_length(v.metadata,'$.includedNumbers')=json_array_length(${sign},'$.native')
  AND NOT EXISTS (SELECT value FROM ${slots}
    EXCEPT SELECT value FROM json_each(${sign},'$.native'))`;

export function languageParent(id: "e.id" | "(SELECT id FROM selected)") {
  return `SELECT p.id,v.id AS variant,f.value->'$.numbers' AS numbers,
    f.value->'$.pages' AS pages,v.source_url AS source
  FROM exams v
  JOIN exams p ON p.source_key=v.metadata->>'$.relatedExamSourceKey'
  LEFT JOIN json_each(${formats}) f ON f.value->>'$.key'=v.source_key
  WHERE v.id=${id} AND p.id<>v.id
    AND p.institution_id=v.institution_id AND p.year=v.year
    AND p.phase=v.phase AND p.kind=v.kind
    AND (p.metadata->'$.qualificationExam') IS (v.metadata->'$.qualificationExam')
    AND ((f.value IS NULL AND p.source_url=v.source_url AND v.source_url<>'')
      OR (f.value IS NOT NULL AND ${registered}))
    AND json_type(p.metadata,'$.relatedExamSourceKey') IS NULL
    AND json_type(v.metadata,'$.includedNumbers')='array'
    AND json_type(v.metadata,'$.totalOriginal')='integer'
    AND json_type(p.metadata,'$.totalOriginal')='integer'
    AND p.metadata->>'$.totalOriginal'=${total}
    AND ${declaredGaps} AND EXISTS (${complete}) AND EXISTS (${replacements})`;
}
