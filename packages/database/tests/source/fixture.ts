import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Asset } from "../../src/source";

const tables = [
  "institutions",
  "subjects",
  "exams",
  "questions",
  "assets",
  "courses",
  "modules",
  "lessons",
  "course-lessons",
  "essay-prompts",
  "essay-models",
  "essay-repertoires",
  "training-tracks",
  "training-stages",
  "question-coverage",
];
const institution = { slug: "alfa", name: "Pesquisa Alfa", shortName: "Alfa" };

export class SourceFixture {
  readonly root = mkdtempSync(join(tmpdir(), "atlas-content-"));
  private readonly manifest = {
    format: "atlas-content/1",
    createdAt: "2025-01-28T20:09:20.555Z",
    counts: { institutions: 1 },
    assets: { count: 0, bytes: 0 },
    files: {} as Record<string, { sha256: string; bytes: number; records: number }>,
  };

  constructor(included = tables) {
    for (const table of included) {
      const body = table === "institutions" ? JSON.stringify(institution) : "";

      this.set(table, body, body ? 1 : 0);
    }
  }

  setAssets(assets: Asset[], totals?: { count: number; bytes: number }) {
    this.manifest.assets = totals ?? {
      count: assets.length,
      bytes: assets.reduce((sum, asset) => sum + asset.bytes, 0),
    };
    const lines = assets.map((asset) => JSON.stringify(asset));

    this.set("assets", lines.join("\n"), assets.length);
  }

  set(table: string, body: string | Buffer, records: number) {
    const file = `${table}.ndjson`;
    this.manifest.files[file] = {
      sha256: createHash("sha256").update(body).digest("hex"),
      bytes: Buffer.byteLength(body),
      records,
    };
    writeFileSync(join(this.root, file), body);
    writeFileSync(join(this.root, "manifest.json"), JSON.stringify(this.manifest));
  }

  remove() {
    rmSync(this.root, { recursive: true, force: true });
  }
}
