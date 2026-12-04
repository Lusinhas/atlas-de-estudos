import { isDeepStrictEqual } from "node:util";
import { literal } from "../../database/sql/value";
import type { Reading } from "../catalog";
import { matches } from "./compare";

export function updateOptions(review: Reading, token: string) {
  const target = review.original;
  const original = target?.choices ?? [];
  const pending = `SELECT q.id FROM questions q WHERE q.source_key=${literal(review.key)}
    AND q.source_url IS ${literal(review.url)} AND q.number=${review.number}
    AND q.exam_id=(SELECT id FROM exams WHERE source_key=${literal(review.parent)})
    AND json_valid(q.metadata) AND q.metadata->>'$.transcription.updating'=${literal(token)}`;

  return original.flatMap((option, index) => {
    const old = review.before.choices?.[index];

    if (
      !old ||
      (isDeepStrictEqual(old.content, option.content) && old.asset === option.asset)
    ) {
      return [];
    }

    return [
      `UPDATE question_choices AS c SET content=${literal(option.content)},
      asset_id=${literal(option.asset)}
      WHERE c.question_id=(${pending}) AND c.letter=${literal(option.letter)}
      AND c.position=${option.position} AND c.asset_id IS ${literal(old.asset)}
      AND ${matches("c.content", literal(old.content))};`,
    ];
  });
}
