import { join } from "node:path";
import type { Table } from "../../content";
import type { DivisionArchive } from "../../divisions";
import { digest, write, writeReport } from "../../runtime";
import type { ReviewedSeed } from "../../transcripts";
import { checks } from "../guard";
import { Insert, prune } from "../sql";
import { RemoteFiles } from "./remote";
import { writeRows } from "./rows";
import { seedRows } from "./seeds";

export class Archive {
  readonly files: string[];
  private readonly remote?: RemoteFiles;
  readonly counts: Record<string, number> = {};
  private readonly checksums: Record<string, { count: number; keysSha256: string }> =
    {};

  constructor(
    readonly root: string,
    remote = false,
  ) {
    this.remote = remote ? new RemoteFiles(root) : undefined;
    this.files = this.remote?.files ?? [];
  }

  preflight(tables: Table[]) {
    for (const table of tables) {
      const statements = [...checks(table)];

      if (statements.length) {
        this.sql("00_check_" + table.name, statements);
      }
    }
  }

  table(table: Table, index: number, seed?: ReviewedSeed, divisions?: DivisionArchive) {
    const keys = table.rows.map((row) => table.key(row));
    const count = keys.length;

    if (new Set(keys).size !== count) {
      throw new Error("Chaves repetidas na tabela " + table.name);
    }

    this.counts[table.name] = count;
    this.checksums[table.name] = { count, keysSha256: digest(keys.sort()) };
    writeRows(join(this.root, "rows", table.name + ".ndjson"), table.rows);
    const first = table.rows[0];

    if (first) {
      const insert = new Insert(table, first);
      const { normal, protectedSql } = seedRows(table, seed, divisions);
      this.chunks(table, index, insert, normal);

      if (protectedSql.length) {
        this.sql("seed_" + table.name, protectedSql);
      }
    }
  }

  reconcile(tables: Table[], divisions?: DivisionArchive) {
    for (const table of tables.toReversed()) {
      this.sql("99_prune_" + table.name, [
        ...prune(table, divisions?.preserved(table)),
      ]);
    }
  }

  finish(assetsChecksum: string) {
    this.remote?.flush();
    writeReport(join(this.root, "checksums.json"), {
      tables: this.checksums,
      assetsChecksum,
    });
  }

  private chunks(table: Table, index: number, insert: Insert, rows: Table["rows"]) {
    if (this.remote) {
      this.remote.add(insert.batches(rows));

      return;
    }

    const prefix = String(index + 1).padStart(2, "0") + "_" + table.name;
    const chunk = table.name === "question_choices" ? 1000 : 400;

    for (let offset = 0; offset < rows.length; offset += chunk) {
      const page = String(offset / chunk + 1).padStart(3, "0");
      const filename = rows.length > chunk ? prefix + "-" + page : prefix;
      const batch = rows.slice(offset, offset + chunk);

      this.sql(
        filename,
        batch.map((row) => insert.row(row)),
      );
    }
  }

  sql(name: string, statements: string[]) {
    if (!statements.length) {
      return;
    }

    if (this.remote) {
      this.remote.add(statements);

      return;
    }

    const path = join(this.root, "sql", name + ".sql");

    write(path, statements.join("\n") + "\n");
    this.files.push(path);
  }
}
