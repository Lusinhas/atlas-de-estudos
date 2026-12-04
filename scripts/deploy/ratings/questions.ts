import type { Row, Table } from "../content/schema";
import { batches } from "../revisions";

const estimates = ["editorial-estimate", "rule-estimate"];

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

export function completeRatings(tables: Table[], editions: Table[]) {
  const rows = tables.find((table) => table.name === "questions")?.rows ?? [];
  const known = new Map(ratings(editions).map((value) => [value.key, value]));

  for (const row of rows) {
    const next = known.get(String(row.source_key));
    const metadata = row.metadata as Row;
    const previous = metadata?.difficultyReview as Row | undefined;

    if (
      next &&
      (!row.difficulty ||
        (next.review &&
          previous?.label === row.difficulty &&
          estimates.includes(String(previous?.basis))))
    ) {
      row.difficulty = next.label;

      if (next.review) {
        row.metadata = { ...metadata, difficultyReview: next.review };
      }
    }
  }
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
