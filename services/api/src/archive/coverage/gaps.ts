const gaps = "json_each(v.metadata,'$.missingNumbers')";
const kept = "json_each(p.metadata,'$.includedNumbers')";

export function availableCount(alias: "e" | "v") {
  return `(${alias}.metadata->>'$.totalOriginal'
    - coalesce(json_array_length(${alias}.metadata,'$.missingNumbers'),0))`;
}

const outside = `SELECT 1 FROM ${gaps} m
  WHERE m.type<>'integer' OR m.value NOT BETWEEN 1 AND v.metadata->>'$.totalOriginal'
    OR (m.key>0 AND m.value<=json_extract(v.metadata,'$.missingNumbers['||max(m.key-1,0)||']'))
    OR EXISTS (SELECT 1 FROM questions q
      WHERE q.exam_id IN (p.id,v.id) AND q.number=m.value)`;

const parentSlots = `json_type(p.metadata,'$.includedNumbers')='array'
  AND json_array_length(p.metadata,'$.includedNumbers')=${availableCount("v")}
  AND NOT EXISTS (SELECT q.number FROM questions q WHERE q.exam_id=p.id
    EXCEPT SELECT value FROM ${kept} WHERE type='integer')`;

export const declaredGaps = `(
  (json_type(p.metadata,'$.missingNumbers') IS NULL
    AND json_type(v.metadata,'$.missingNumbers') IS NULL)
  OR (
    json_type(p.metadata,'$.missingNumbers')='array'
    AND json_type(v.metadata,'$.missingNumbers')='array'
    AND (p.metadata->'$.missingNumbers')=(v.metadata->'$.missingNumbers')
    AND NOT EXISTS (${outside}) AND ${parentSlots}
  )
)`;
