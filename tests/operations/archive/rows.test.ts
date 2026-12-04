import { expect, test } from "bun:test";
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { Deployment } from "../fixtures";

test("o NDJSON preserva registros de vários blocos, acentos e campos nulos", () => {
  using fixture = new Deployment();
  const texto = "Ciência, ação e árvore 🌳".repeat(1_800);
  fixture.archive.subjects = Array.from({ length: 10 }, (_, position) => ({
    slug: position === 0 ? "historia" : `tema-${position}`,
    name: `${texto} ${position}`,
    area: "Humanas",
    position,
  }));
  const report = fixture.generate();
  const file = join(fixture.out, "d1/rows/subjects.ndjson");
  const raw = readFileSync(file, "utf8");
  expect(raw.length).toBeGreaterThan(256 * 1024);
  expect(raw.endsWith("\n")).toBe(true);
  expect(report.counts.subjects).toBe(10);
  const lines = raw.trimEnd().split("\n");
  expect(lines).toHaveLength(10);

  for (const [index, line] of lines.entries()) {
    const { id, ...data } = JSON.parse(line);
    const subject = fixture.archive.subjects[index];
    expect(typeof id).toBe("string");
    expect(data).toEqual({
      ...subject,
      parent_id: null,
      created_at: fixture.archive.manifest.createdAt,
    });
  }

  expect(fixture.verify("--skip-r2").status).toBe(0);
  fixture.archive.questions = [];
  fixture.archive.subjects = [];
  fixture.generate();
  expect(readFileSync(file, "utf8")).toBe("");
});

test("a verificação identifica uma linha alterada e chaves ausentes no arquivo", () => {
  using fixture = new Deployment();
  fixture.generate();
  const path = join(fixture.out, "d1/rows/exams.ndjson");
  const exam = JSON.parse(readFileSync(path, "utf8"));
  writeFileSync(
    path,
    `${JSON.stringify({ ...exam, institution_id: "sem-vínculo" })}\n`,
  );
  const altered = fixture.verify("--skip-r2");
  expect(altered.status).toBe(1);
  expect(JSON.parse(altered.stdout).issues).toEqual([
    "Arquivo exams: linha divergente para prova.",
  ]);

  writeFileSync(path, "");
  const missing = fixture.verify("--skip-r2");
  expect(missing.status).toBe(1);
  expect(JSON.parse(missing.stdout).issues).toContain(
    "Arquivo exams: chaves ou contagem divergentes.",
  );
});

test("uma falha de publicação conserva a cópia anterior e remove o temporário", () => {
  using fixture = new Deployment();
  fixture.generate();
  const rows = join(fixture.out, "d1/rows");
  const path = join(rows, "subjects.ndjson");
  const prior = join(rows, "anterior.ndjson");
  const original = readFileSync(path);
  const subjects = fixture.archive.subjects;
  fixture.archive.subjects = [...subjects, ...subjects];

  expect(() => fixture.generate()).toThrow(/Chave repetida/);
  expect(readFileSync(path)).toEqual(original);

  fixture.archive.subjects = subjects;
  renameSync(path, prior);
  mkdirSync(path);
  const preserved = join(path, "anterior.ndjson");
  renameSync(prior, preserved);
  const files = readdirSync(rows).sort();

  expect(() => fixture.generate()).toThrow(/subjects\.ndjson/);
  expect(readFileSync(preserved)).toEqual(original);
  expect(readdirSync(rows).sort()).toEqual(files);
});
