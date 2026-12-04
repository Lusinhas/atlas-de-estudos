import type { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { QuestionSolution } from "@atlas/core";
import type { Deployment } from "../fixtures";

interface Correction {
  key: string;
  solution: { original: QuestionSolution; before: QuestionSolution };
}

const path = join(import.meta.dir, "../../../services/api/data/transcripts/uerj.json");
const corrections: Correction[] = JSON.parse(readFileSync(path, "utf8"));
export const review = corrections.find((r) => r.solution);
export function generate(job: Deployment, mode: string) {
  if (mode === "integral") {
    job.generate("--editions");

    return job.sql();
  }

  const input = Bun.spawnSync({
    cmd: [process.execPath, "run", "db:d1:editions", "--file-only", "--out", job.out],
  });
  expect(input.exitCode, input.stderr.toString()).toBe(0);

  return [readFileSync(join(job.out, "editions.sql"), "utf8")];
}

export function restore(db: Database, id: string, previous: QuestionSolution) {
  db.query(`UPDATE question_solutions SET title=?,steps=?,why=?,parts=?,kind=?,
    author=?,source_provider=?,source_page=?,source_url=? WHERE id=?`).run(
    previous.title,
    JSON.stringify(previous.steps),
    previous.why,
    JSON.stringify(previous.parts),
    previous.kind,
    previous.author,
    previous.sourceProvider,
    previous.sourcePage,
    previous.sourceUrl,
    id,
  );
}
