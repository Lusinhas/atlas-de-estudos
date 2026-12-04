import { conflicts, type Row, type Table } from "../../content";

import { abortIdentity, literal } from "./value";

export class Insert {
  private readonly columns: string[];
  private readonly prefix: string;
  private readonly suffix: string;
  private readonly remoteSuffix: string;

  constructor(table: Table, first: Row, preserved: readonly string[] = []) {
    this.columns = Object.keys(first);
    const conflict: readonly string[] = conflicts[table.name];
    const keys = conflict.map(identifier).join(",");
    const fields = this.columns.map(identifier).join(",");
    const update = this.columns.filter(
      (key) => key !== "id" && !conflict.includes(key) && !preserved.includes(key),
    );
    const changes = update.map(
      (key) => `${identifier(key)}=excluded.${identifier(key)}`,
    );

    const compared = [...update];

    if (table.name !== "institutions" && first.id && !conflict.includes("id")) {
      const fail = abortIdentity(table.name, "excluded.id");
      changes.push(`id=CASE WHEN id=excluded.id THEN id ELSE ${fail} END`);
      compared.push("id");
    }

    this.prefix = `INSERT INTO "${table.name}" (${fields}) VALUES `;
    const updateSql = changes.length ? "UPDATE SET " + changes.join(",") : "NOTHING";
    this.suffix = ` ON CONFLICT (${keys}) DO ${updateSql}`;
    const prior = compared.map(identifier).join(",");
    const next = compared.map((key) => `excluded.${identifier(key)}`).join(",");
    this.remoteSuffix = changes.length
      ? `${this.suffix} WHERE (${prior}) IS NOT (${next});`
      : this.suffix + ";";
  }

  row(row: Row) {
    return this.prefix + this.tuple(row) + this.suffix + ";";
  }

  *batches(rows: readonly Row[]) {
    const overhead = Buffer.byteLength(this.prefix + this.remoteSuffix);
    let tuples: string[] = [];
    let bytes = overhead;

    for (const row of rows) {
      const tuple = this.tuple(row);
      const size = Buffer.byteLength(tuple);

      if (tuples.length && (bytes + size + 1 > 100_000 || tuples.length >= 200)) {
        yield this.prefix + tuples.join(",") + this.remoteSuffix;
        tuples = [];
        bytes = overhead;
      }

      if (overhead + size > 100_000) {
        yield this.single(row);
        continue;
      }

      tuples.push(tuple);
      bytes += size + 1;
    }

    if (tuples.length) {
      yield this.prefix + tuples.join(",") + this.remoteSuffix;
    }
  }

  private tuple(row: Row) {
    return "(" + this.columns.map((key) => literal(row[key])).join(",") + ")";
  }

  private single(row: Row) {
    const sql = this.row(row);

    if (Buffer.byteLength(sql) > 100_000) {
      throw new Error(`Registro excede o limite de 100 kB do D1: ${row.id}`);
    }

    return sql;
  }
}

function identifier(name: string) {
  return `"${name}"`;
}
