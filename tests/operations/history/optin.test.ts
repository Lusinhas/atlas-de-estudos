import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { catalogTest, catalogDatabaseTest as test } from "../../inputs/bun";
import { Deployment, migrate } from "../fixtures";
import { isolatedCatalog } from "./catalog";
import { external } from "./source";

test("a substituição de uma resolução externa exige autorização explícita no item", () => {
  using job = new Deployment();
  const entry = external(job, true);

  using db = new Database(":memory:");
  migrate(db);
  job.apply(db);

  const cwd = isolatedCatalog(job, entry);
  db.exec(job.editionSql(cwd));

  const current = db
    .query(`SELECT s.kind,s.author,s.steps,q.metadata->'$.solutionHistory' AS history
    FROM questions q JOIN question_solutions s ON q.id=s.question_id WHERE q.source_key=?`)
    .get(entry.review.key);
  expect(current).toMatchObject({
    kind: "externo",
    author: entry.older.author,
    steps: JSON.stringify(entry.older.steps),
    history: null,
  });
  expect(
    db
      .query("SELECT id FROM student_questions WHERE source_key=?")
      .get(entry.review.key),
  ).toBeNull();
}, 30_000);

catalogTest("o catálogo recusa atribuir a mesma explicação externa ao Atlas", () => {
  using job = new Deployment();
  const entry = external(job, true);
  const cwd = isolatedCatalog(job, entry);
  const sample = {
    ...entry.review,
    solution: {
      before: entry.older,
      original: { ...entry.older, kind: "editorial", author: "Atlas de Estudos" },
      archiveExternal: true,
    },
  };
  const path = join(cwd, "services/api/data/transcripts/sample.json");
  writeFileSync(path, JSON.stringify([sample]));
  const command = job.generateEditions(cwd);

  expect(command.exitCode).toBe(1);
  expect(command.stderr.toString()).toContain("Conferência inválida");
});
