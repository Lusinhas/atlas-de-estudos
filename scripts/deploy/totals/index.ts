import { batches } from "../revisions";
import { type Extent } from "./records";

export { extents } from "./records";

export function totalStatements(rows: Extent[]) {
  const meta = "CASE WHEN json_valid(e.metadata) THEN e.metadata ELSE 'null' END";

  return batches(
    rows,
    (group) => `UPDATE exams AS e SET
    metadata=json_insert(e.metadata,'$.totalOriginal',r.value->>'$.total')
    FROM json_each(${group}) r WHERE e.source_key=r.value->>'$.key'
    AND e.year=r.value->>'$.year' AND e.phase=r.value->>'$.phase'
    AND e.booklet=r.value->>'$.booklet' AND e.source_url=r.value->>'$.url'
    AND e.institution_id=(SELECT id FROM institutions WHERE slug=r.value->>'$.board')
    AND json_type(${meta})='object' AND json_type(${meta},'$.totalOriginal') IS NULL
    AND (json_type(${meta},'$.originalQuestionCount') IS NULL
      OR ${meta}->>'$.originalQuestionCount'=r.value->>'$.total'
      OR ${meta}->>'$.originalQuestionCount'=CAST(r.value->>'$.total' AS TEXT));`,
  );
}
