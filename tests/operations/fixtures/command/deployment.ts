import type { Database } from "bun:sqlite";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { catalog } from "../database";
import { source } from "../source";

export class Deployment {
  readonly root = mkdtempSync(join(tmpdir(), "atlas-operations-"));
  readonly out = join(this.root, "out");
  readonly archive = source(join(this.root, "source"));

  apply(db: Database) {
    catalog(db, this.archive);
  }

  generateEditions(cwd: string) {
    return Bun.spawnSync({
      cwd,
      cmd: [
        process.execPath,
        "scripts/deploy/index.ts",
        "editions",
        "--file-only",
        "--local",
        "--config",
        join(this.root, "wrangler.json"),
        "--out",
        this.out,
      ],
    });
  }

  editionSql(cwd: string) {
    const result = this.generateEditions(cwd);

    if (result.exitCode) {
      throw new Error(result.stderr.toString());
    }

    return readFileSync(join(this.out, "editions.sql"), "utf8");
  }

  [Symbol.dispose]() {
    rmSync(this.root, { recursive: true, force: true });
  }
}
