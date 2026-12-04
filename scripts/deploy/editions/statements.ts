import { conflicts, type Row, type Table } from "../content/schema";
import { Tuples } from "../database/sql/tuples";
import { literal } from "../database/sql/value";
import { seedGroup } from "../publication/seed";

const parents = new Set(["exam_id", "subject_id", "topic_id", "question_id"]);

export class Seed {
  private readonly links = new Map<string, string>();
  private readonly questions = new Map<string, { key: string; hash: string }>();

  insert(table: Table): string[] {
    const sql: string[] = [];
    let tuples: Tuples | undefined;
    let names: string | undefined;

    for (const row of table.rows) {
      const columns = Object.keys(row);
      const fields = columns.join(",");

      if (!tuples || fields !== names) {
        tuples?.flush();
        const [prefix, suffix] = seedGroup(table, columns);
        tuples = new Tuples(prefix, suffix, sql);
        names = fields;
      }

      tuples.add(this.tuple(table, row, columns));
    }

    tuples?.flush();

    return sql;
  }

  revisions() {
    return [...this.questions.values()].map(({ key, hash }) => [key, hash] as const);
  }

  private tuple(table: Table, row: Row, columns: string[]) {
    const keys = conflicts[table.name];
    const predicate = keys.map((key) => `${key}=${this.value(key, row[key])}`);
    const lookup = `SELECT id FROM ${table.name} WHERE ${predicate.join(" AND ")}`;
    this.links.set(String(row.id), `(${lookup})`);

    const record = table.name === "questions" ? this.prepare(row) : row;
    const values = columns.map((key) => this.value(key, record[key]));

    if (row.question_id !== undefined) {
      const parent = this.questions.get(String(row.question_id));

      if (!parent) {
        throw new Error("Questão ausente ao preparar alternativas ou resolução.");
      }

      values[columns.indexOf("question_id")] = literal(parent.key);
      values.push(literal(parent.hash));
    }

    return "(" + values.join(",") + ")";
  }

  private prepare(row: Row): Row {
    const metadata = row.metadata as Record<string, unknown>;
    const hash = metadata.contentHash;

    if (typeof hash !== "string" || typeof row.source_key !== "string") {
      throw new Error("Questão sem assinatura de conteúdo.");
    }

    this.questions.set(String(row.id), { key: row.source_key, hash });

    return { ...row, metadata: { ...metadata, atlasPendingEdition: hash } };
  }

  private value(column: string, value: unknown) {
    if (parents.has(column) && typeof value === "string") {
      const link = this.links.get(value);

      if (!link) {
        throw new Error(`Referência ausente no lote: ${column}`);
      }

      return link;
    }

    return literal(value);
  }
}
