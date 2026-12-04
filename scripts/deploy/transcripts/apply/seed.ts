import { conflicts, identity, type Row, type Table } from "../../content/schema";
import { literal } from "../../database/sql/value";
import { batches } from "../../revisions";
import type { Reading } from "../catalog";
import { clearProof } from "./snapshot";

const pending = "$.atlasReviewSeed";

export class ReviewedSeed {
  private readonly questions: Set<string>;
  private readonly exams: Set<string>;
  private readonly essays: Set<string>;
  private readonly models: Set<string>;
  private readonly tokens = new Map<string, string>();

  constructor(
    readings: Reading[],
    tables: Table[],
    additionalKeys: Iterable<string> = [],
    private readonly protectRatings = true,
    exams: Iterable<string> = [],
    models: Iterable<string> = [],
  ) {
    this.exams = new Set(exams);
    this.models = new Set(models);
    this.questions = new Set([
      ...additionalKeys,
      ...readings.filter((r) => r.kind === "question").map((r) => r.key),
    ]);
    this.essays = new Set(readings.filter((r) => r.kind === "essay").map((r) => r.key));

    for (const table of tables) {
      if (table.name === "questions") {
        this.addQuestions(table.rows);
      }
    }
  }

  owns(table: Table, row: Row) {
    switch (table.name) {
      case "exams":
        return this.exams.has(String(row.source_key));
      case "questions":
        return this.tokens.has(String(row.id));
      case "essay_models":
        return this.models.has(String(row.source_key));
      case "essay_prompts":
        return this.essays.has(String(row.source_key));
      case "question_choices":
      case "question_solutions":
        return this.tokens.has(String(row.question_id));
      default:
        return false;
    }
  }

  insert(table: Table, item: Row) {
    const row: Row = table.name === "questions" ? this.prepare(item) : item;
    const columns = Object.keys(row);
    const values = columns.map((column) => literal(row[column])).join(",");
    const token = this.tokens.get(String(row.question_id));
    const selection = token
      ? `SELECT ${values} WHERE EXISTS (SELECT 1 FROM questions
        WHERE id=${literal(row.question_id)} AND metadata->>'${pending}'=${literal(token)})`
      : `VALUES (${values})`;

    return `INSERT INTO "${table.name}" (${columns.join(",")}) ${selection}
      ON CONFLICT (${conflicts[table.name].join(",")}) DO NOTHING;`;
  }

  finish() {
    return batches(
      [...this.tokens],
      (group) =>
        `UPDATE questions AS q SET metadata=json_remove(q.metadata,'${pending}')
      FROM json_each(${group}) i WHERE q.id=i.value->>0
      AND q.metadata->>'${pending}'=i.value->>1;`,
    );
  }

  private addQuestions(rows: Row[]) {
    for (const row of rows) {
      const metadata = row.metadata as Row;
      const key = String(row.source_key);

      if (
        (this.protectRatings && metadata.difficultyReview) ||
        this.questions.has(key)
      ) {
        this.tokens.set(identity("question", key), String(metadata.contentHash));
      }
    }
  }

  private prepare(item: Row) {
    const metadata = { ...(item.metadata as Row) };
    metadata.atlasReviewSeed = this.tokens.get(String(item.id));

    const staged = { ...item, metadata };

    if (this.protectRatings) {
      clearProof(staged);
    }

    return staged;
  }
}
