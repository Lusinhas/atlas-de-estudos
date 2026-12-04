import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { SourcePackage } from "../../../../packages/database/src/source";

const files = {
  institutions: "institutions",
  subjects: "subjects",
  exams: "exams",
  questions: "questions",
  assets: "assets",
  courses: "courses",
  modules: "modules",
  lessons: "lessons",
  courseLessons: "course-lessons",
  prompts: "essay-prompts",
  models: "essay-models",
  repertoires: "essay-repertoires",
  tracks: "training-tracks",
  stages: "training-stages",
  coverage: "question-coverage",
} as const;

export function writeSource(archive: SourcePackage) {
  mkdirSync(archive.root, { recursive: true });
  const entries: SourcePackage["manifest"]["files"] = {};
  const counts: Record<string, number> = {};

  for (const key of Object.keys(files) as (keyof typeof files)[]) {
    const rows = archive[key];
    const file = `${files[key]}.ndjson`;
    const bytes = rows.map((row) => `${JSON.stringify(row)}\n`).join("");
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    entries[file] = { records: rows.length, bytes: Buffer.byteLength(bytes), sha256 };
    const count = key === "coverage" ? "coverageRecords" : camelCase(files[key]);
    counts[count] = rows.length;
    writeFileSync(join(archive.root, file), bytes);
  }

  const assets = {
    count: archive.assets.length,
    bytes: archive.assets.reduce((sum, asset) => sum + asset.bytes, 0),
  };
  const manifest = { ...archive.manifest, counts, files: entries, assets };
  writeFileSync(join(archive.root, "manifest.json"), JSON.stringify(manifest));
}

function camelCase(name: string) {
  return name.replace(/-([a-z])/gu, (_, letter: string) => letter.toUpperCase());
}
