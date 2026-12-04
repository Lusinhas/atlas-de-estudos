import type { QuestionSolution } from "@atlas/core";
import { identity, type Row } from "../../content/schema";
import { digest } from "../../runtime";
import type { Reading } from "../catalog";
import { retain } from "../history/memory";
import { atlas, fields } from "./fields";

export class Solutions {
  private readonly byQuestion: Map<unknown, Row>;

  constructor(private readonly rows: Row[]) {
    this.byQuestion = new Map(rows.map((row) => [row.question_id, row]));
  }

  apply(
    question: Row,
    patch?: Reading["solution"],
    formatted?: QuestionSolution,
    previous?: QuestionSolution,
  ) {
    if (!patch) {
      return true;
    }

    const row = this.byQuestion.get(question.id);
    const stored =
      row && Object.fromEntries(fields.map(([key, col]) => [key, row[col] ?? null]));
    const current = digest(stored ?? null);

    const prior = digest(patch.before);
    const keep = patch.archiveExternal === true && patch.before?.kind === "externo";

    if (
      keep &&
      patch.before &&
      (!row || !retain(question, row, patch.before, current === prior))
    ) {
      return false;
    }

    if (
      current !== digest(patch.original) &&
      (!formatted || current !== digest(formatted))
    ) {
      const raw = current === prior && (!patch.before || atlas(patch.before) || keep);

      if (!raw && (!previous || !atlas(previous) || current !== digest(previous))) {
        return false;
      }

      const target = row ?? this.create(question);
      Object.assign(target, this.columns(patch.original));
    }

    return true;
  }

  private create(question: Row) {
    const row: Row = {
      id: identity("solution", String(question.source_key)),
      question_id: question.id,
      created_at: question.created_at,
    };
    this.rows.push(row);
    this.byQuestion.set(question.id, row);

    return row;
  }

  private columns(value: QuestionSolution) {
    return Object.fromEntries(fields.map(([key, column]) => [column, value[key]]));
  }
}
