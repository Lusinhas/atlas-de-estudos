import { identity, type Table } from "../content/schema";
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

export function moveRows(table: Table, corrections: Move[]) {
  const changed = new Map(corrections.map((move) => [move.question, move]));

  for (const row of table.rows) {
    const move = changed.get(String(row.source_key));

    if (move && row.exam_id === identity("exam", move.from)) {
      row.exam_id = identity("exam", move.to);
    }
  }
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

export function updateCounts(tables: Table[], keys: string[]) {
  const counts = new Map(keys.map((key) => [identity("exam", key), 0]));

  for (const row of tables.find((table) => table.name === "questions")?.rows ?? []) {
    const id = String(row.exam_id);
    const count = counts.get(id);

    if (count !== undefined) {
      counts.set(id, count + 1);
    }
  }

  for (const exam of tables.find((table) => table.name === "exams")?.rows ?? []) {
    const count = counts.get(String(exam.id));

    if (count !== undefined) {
      exam.question_count = count;
    }
  }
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
