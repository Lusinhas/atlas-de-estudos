import type { Database } from "bun:sqlite";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { Asset } from "../../../../packages/database/src/source";
import { cli, Deployment, writeSource } from "../../fixtures";
import { isolatedCatalog } from "../../history/catalog";
import type { Division } from "./catalog";

export class DivisionPackage extends Deployment {
  readonly project = isolatedCatalog(this);

  constructor(pair: Division) {
    super();
    const data = join(this.project, "services/api/data");
    mkdirSync(join(data, "divisions"));
    this.catalog(pair);
    const scripts = { "deploy:d1": "bun scripts/deploy/index.ts d1" };
    writeFileSync(join(this.project, "package.json"), JSON.stringify({ scripts }));
    this.media(data, pair);
  }

  override generate(...flags: string[]) {
    writeSource(this.archive);
    const result = cli(
      "deploy:d1",
      this.archive.root,
      this.out,
      ["--file-only", ...flags],
      {},
      this.project,
    );

    if (result.status !== 0) {
      throw new Error(result.stderr || result.stdout);
    }

    return this.report();
  }

  catalog(pair: Division) {
    const file = join(
      this.project,
      "services/api/data/divisions",
      pair.course + ".json",
    );
    writeFileSync(file, JSON.stringify([pair]));
  }

  increment(db: Database) {
    const build = Bun.spawnSync({
      cwd: this.project,
      cmd: [
        process.execPath,
        "scripts/deploy/index.ts",
        "editions",
        "--file-only",
        "--out",
        this.out,
        "--config",
        join(this.root, "wrangler.json"),
      ],
    });

    if (build.exitCode !== 0) {
      throw new Error(build.stderr.toString());
    }

    db.exec(readFileSync(join(this.out, "editions.sql"), "utf8"));
  }

  private media(data: string, pair: Division) {
    const path = "transcripts/media";
    const source = resolve(import.meta.dir, "../../../../services/api/data", path);
    const target = join(data, path);
    const manifest: Asset[] = JSON.parse(
      readFileSync(join(source, "manifest.json"), "utf8"),
    );
    const docs = JSON.stringify(pair.parts);
    const assets = manifest.filter((a) => docs.includes(JSON.stringify(a.key)));

    for (const asset of assets) {
      mkdirSync(dirname(join(target, asset.sourcePath)), { recursive: true });
      copyFileSync(join(source, asset.sourcePath), join(target, asset.sourcePath));
    }

    writeFileSync(join(target, "manifest.json"), JSON.stringify(assets));
  }
}
