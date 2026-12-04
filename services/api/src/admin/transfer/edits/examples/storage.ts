import { Failure, invalid } from "../../../../runtime";
import { utf8 } from "../../archive";
import type { Change } from "../changes";

export async function writeExamples(db: D1Database, changes: Change[]) {
  const rows = changes.flatMap(({ key, bankExamples }) =>
    bankExamples ? [{ key, items: bankExamples }] : [],
  );
  const keys = new Set(rows.flatMap((row) => row.items.map((item) => item.sourceKey)));

  if (!rows.length) {
    return [];
  }

  const encoded = JSON.stringify([...keys]);
  const data = JSON.stringify(rows);

  if (utf8.encode(data).length > 1_800_000 || utf8.encode(encoded).length > 1_800_000) {
    throw new Failure(
      413,
      "SIZE",
      "Divida as revisões de exemplos em mais de um pacote.",
    );
  }

  const absent = await db
    .prepare(`SELECT src.value FROM json_each(?) src
    WHERE NOT EXISTS(SELECT 1 FROM questions q WHERE q.source_key=src.value
      AND q.has_solution=1 AND q.kind<>'redacao' AND EXISTS(
        SELECT 1 FROM question_solutions s WHERE s.question_id=q.id
        AND (json_array_length(s.steps)>0 OR json_array_length(s.parts)>0
          OR length(trim(s.why))>0))) LIMIT 1`)
    .bind(encoded)
    .first<string>("value");

  if (absent) {
    invalid(`A questão resolvida de origem está indisponível: ${absent}.`);
  }

  return [
    db
      .prepare(`WITH revisions AS MATERIALIZED
    (SELECT value->>'$.key' AS key,value->'$.items' AS items FROM json_each(?))
    UPDATE lesson_studies SET document=json_set(document,
      '$.bankExamples',json(items),'$.bankExamplesRevised',json('true'))
    FROM revisions WHERE lesson_studies.source_key=revisions.key`)
      .bind(data),
  ];
}
