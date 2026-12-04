import { literal } from "../database/sql/value";
import { batches } from "../revisions";

interface Move {
  question: string;
  from: string;
  to: string;
}

export function moves(raw: unknown): Move[] {
  if (!Array.isArray(raw) || !raw.every(isMove)) {
    throw new Error("Remanejamentos de questões inválidos.");
  }

  return raw;
}

function isMove(value: unknown): value is Move {
  if (!value || typeof value !== "object") {
    return false;
  }

  const entry = value as Record<string, unknown>;

  return (
    ["question", "from", "to"].every(
      (key) => typeof entry[key] === "string" && /^[a-z0-9-]+$/.test(entry[key]),
    ) && entry.from !== entry.to
  );
}

export function moveStatements(corrections: Move[]) {
  const exam = (key: string) =>
    `(SELECT id FROM exams WHERE source_key=${literal(key)})`;

  return corrections.map(
    (move) =>
      `UPDATE questions SET exam_id=${exam(move.to)} WHERE source_key=${literal(move.question)}` +
      ` AND exam_id=${exam(move.from)} AND ${exam(move.to)} IS NOT NULL;`,
  );
}

export function countStatement(keys: string[]) {
  const value = "(SELECT count(*) FROM questions q WHERE q.exam_id=exams.id)";

  return batches(
    keys,
    (group) =>
      `UPDATE exams SET question_count=${value}
     WHERE source_key IN (SELECT value FROM json_each(${group}))
     AND question_count<>${value};`,
  );
}
