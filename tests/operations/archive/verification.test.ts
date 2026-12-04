import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { Deployment, migrate, seedDatabase, verifier } from "../fixtures";

test("o relatório D1 verifica vínculos sem depender do UUID gerado da instituição", () => {
  using fixture = new Deployment();
  const path = join(fixture.root, "archive.sqlite");
  using db = new Database(path);
  migrate(db);
  seedDatabase(db);
  const settings = { title: "Leitura", description: "", position: 0 };
  fixture.archive.courses = ["arte", "musica"].map((slug) => ({
    ...settings,
    slug,
    area: "linguagens",
    level: "livre",
  }));
  fixture.archive.modules = [{ ...settings, courseSlug: "arte", slug: "base" }];
  fixture.generate("--replace");
  fixture.apply(db);
  const verify = verifier(fixture, path);

  const intact = verify(8);
  expect(intact.status, intact.stderr).toBe(0);
  expect(JSON.parse(intact.stdout)).toMatchObject({ totalIssues: 0, issues: [] });

  db.run("UPDATE exams SET institution_id='sem-instituicao'");
  db.run("UPDATE modules SET course_id=(SELECT id FROM courses WHERE slug='musica')");
  const altered = verify(8);
  expect(altered.status, altered.stderr).toBe(1);
  const report = JSON.parse(
    readFileSync(join(fixture.out, "deploy-report.json"), "utf8"),
  );
  expect(report.local).toBe(true);
  expect(report.dryRun).toBe(false);
  expect(report.issues).toContain("D1 exams: registro divergente em prova.");
  expect(report.issues).toContain("D1 modules: identidades divergentes (1/1).");

  db.run("UPDATE exams SET id='uuid-administrativo'");
  const keys = verify(0);
  expect(keys.status, keys.stderr).toBe(1);
  expect(JSON.parse(keys.stdout).issues).toEqual([
    "D1 exams: identidades divergentes (1/1).",
    "D1 modules: identidades divergentes (1/1).",
  ]);
}, 10_000);
