import { batches } from "../revisions";
import type { Reading } from "../transcripts/catalog";
import { matches, questionBody } from "../transcripts/sql/compare";

export function wordingStatements(reviews: Reading[]) {
  const approved = reviews.flatMap((row) =>
    row.kind === "question" && row.sourceWording
      ? [
          {
            key: row.key,
            notice: row.sourceWording,
            exam: row.parent,
            number: row.number,
            url: row.url,
            evidence: row.evidence,
            body: row.original ?? row.before,
          },
        ]
      : [],
  );
  const proven = matches("q.metadata->'$.transcription'", "r.value->'$.evidence'");
  const original = matches(questionBody, "r.value->'$.body'");

  return batches(
    approved,
    (group) =>
      `UPDATE questions AS q SET metadata=json_remove(q.metadata,'$.wording')
      FROM json_each(${group}) r
      WHERE q.source_key=r.value->>'$.key' AND q.metadata->>'$.wording'=r.value->>'$.notice'
        AND q.source_url IS r.value->>'$.url' AND q.number=r.value->>'$.number'
        AND q.exam_id=(SELECT id FROM exams WHERE source_key=r.value->>'$.exam')
        AND EXISTS(SELECT 1 FROM student_questions v WHERE v.id=q.id)
        AND ${proven} AND ${original};`,
  );
}
