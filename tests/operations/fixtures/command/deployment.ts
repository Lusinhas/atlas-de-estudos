import type { Database } from "bun:sqlite";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { source, writeSource } from "../source";
import { cli } from "./cli";

interface Report {
  files: string[];
  counts: Record<string, number>;
  database: string;
  local: boolean;
  replace: boolean;
}

export class Deployment {
  readonly root = mkdtempSync(join(tmpdir(), "atlas-operations-"));
  readonly out = join(this.root, "out");
  readonly archive = source(join(this.root, "source"));

  generate(...flags: string[]) {
    writeSource(this.archive);
    const result = cli("deploy:d1", this.archive.root, this.out, [
      "--file-only",
      ...flags,
    ]);

    if (result.status !== 0) {
      throw new Error(result.stderr || result.stdout);
    }

    return this.report();
  }

  verify(...flags: string[]) {
    return cli("deploy:verify", this.archive.root, this.out, ["--dry-run", ...flags]);
  }

  report(): Report {
    return JSON.parse(readFileSync(join(this.out, "d1/report.json"), "utf8"));
  }

  sql(): string[] {
    return this.report().files.map((path) => readFileSync(path, "utf8"));
  }

  apply(db: Database) {
    for (const sql of this.sql()) {
      db.exec(sql);
    }
  }

  rows<T>(table: string): T[] {
    const raw = readFileSync(join(this.out, "d1/rows", `${table}.ndjson`), "utf8");

    return raw
      .trimEnd()
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  }

  [Symbol.dispose]() {
    rmSync(this.root, { recursive: true, force: true });
  }
}
