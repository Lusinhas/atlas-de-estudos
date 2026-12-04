import type { Row, Table } from "../content/schema";
import { batches } from "../revisions";

interface Rating {
  key: string;
  label: string;
  review?: Row;
}

function ratings(tables: Table[]) {
  const rows = tables.find((table) => table.name === "questions")?.rows ?? [];
  const values: Rating[] = [];

  for (const row of rows) {
    const review = (row.metadata as Row)?.difficultyReview as Row | undefined;

    if (
      typeof row.difficulty === "string" &&
      (!review || review.label === row.difficulty)
    ) {
      values.push({ key: String(row.source_key), label: row.difficulty, review });
    }
  }

  return values;
}

export function ratingStatements(tables: Table[]) {
  const meta = "CASE WHEN json_valid(q.metadata) THEN q.metadata ELSE '{}' END";

  return batches(
    ratings(tables),
    (group) =>
      `UPDATE questions AS q SET difficulty=r.value->>'$.label',
      metadata=CASE WHEN r.value->'$.review' IS NULL THEN q.metadata
      ELSE json_set(${meta},'$.difficultyReview',r.value->'$.review') END
     FROM json_each(${group}) r WHERE q.source_key=r.value->>'$.key' AND (
      q.difficulty IS NULL OR
      (r.value->'$.review' IS NOT NULL AND q.difficulty=(${meta})->>'$.difficultyReview.label'
       AND (${meta})->>'$.difficultyReview.basis' IN ('editorial-estimate','rule-estimate')
       AND (${meta})->'$.difficultyReview' IS NOT r.value->'$.review'));`,
  );
}
