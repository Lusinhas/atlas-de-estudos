import { isRow, type Row } from "../../../../../runtime";
import { choiceColumns, solutionColumns } from "../../catalog";
import { writeRows } from "./statements";

export function questionChildren(db: D1Database, records: Row[]) {
  const ids = JSON.stringify(records.map((row) => row.id));
  const choices: Row[] = [];
  const solutions: Row[] = [];

  for (const row of records) {
    if (Array.isArray(row.choices)) {
      const options = row.choices.filter(isRow);
      choices.push(...options.map((choice) => ({ ...choice, questionId: row.id })));
    }

    if (isRow(row.solution)) {
      solutions.push({ ...row.solution, questionId: row.id });
    }
  }

  return [
    db
      .prepare(
        "DELETE FROM question_choices WHERE question_id IN (SELECT value FROM json_each(?))",
      )
      .bind(ids),
    db
      .prepare(
        "DELETE FROM question_solutions WHERE question_id IN (SELECT value FROM json_each(?))",
      )
      .bind(ids),
    ...writeRows(
      db,
      "question_choices",
      [...choiceColumns, "question_id"],
      choices,
      false,
    ),
    ...writeRows(
      db,
      "question_solutions",
      [...solutionColumns, "question_id"],
      solutions,
      false,
    ),
  ];
}
