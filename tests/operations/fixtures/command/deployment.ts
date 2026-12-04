import type { Database } from "bun:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  answers,
  directory,
  exams,
  questions,
} from "../../../../scripts/deploy/content/catalog";
import { References } from "../../../../scripts/deploy/content/schema";
import { literal } from "../../../../scripts/deploy/database/sql";
import { source } from "../source";

export class Deployment {
  readonly root = mkdtempSync(join(tmpdir(), "atlas-operations-"));
  readonly out = join(this.root, "out");
  readonly archive = source(join(this.root, "source"));

  apply(db: Database) {
    const bank = this.archive;
    const refs = new References(bank);
    const tables = [
      ...directory(bank, refs),
      exams(bank, refs),
      questions(bank, refs),
      ...answers(bank),
    ];

    for (const table of tables) {
      for (const row of table.rows) {
        const names = Object.keys(row).join(",");
        const values = Object.values(row).map(literal).join(",");
        db.exec(`INSERT INTO ${table.name} (${names}) VALUES (${values})`);
      }
    }
  }

  [Symbol.dispose]() {
    rmSync(this.root, { recursive: true, force: true });
  }
}
