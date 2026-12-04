import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { Deployment, migrate } from "../fixtures";
import { checkSample, restoreSample, sample } from "./booklets";
import { checkRevisions } from "./revisions";

test("os cadernos novos conservam vínculos e edições ao reaplicar a carga", () => {
  using job = new Deployment();
  const command = Bun.spawnSync({
    cmd: [process.execPath, "run", "db:d1:editions", "--file-only", "--out", job.out],
  });
  expect(command.exitCode, command.stderr.toString()).toBe(0);
  const sql = readFileSync(join(job.out, "editions.sql"), "utf8");
  using db = new Database(":memory:");
  migrate(db);
  db.exec(`INSERT INTO institutions VALUES ('local-ita','ita','ITA','ITA','2025');`);
  db.exec(`INSERT INTO institutions VALUES
    ('local-uel','uel','Nome revisado pela equipe','UEL local','2025'),
    ('local-nova','instituicao-local','Instituição Local','IL','2025');`);
  db.exec(sql);
  const board = db.query("SELECT id,name,short_name FROM institutions WHERE slug=?");
  expect(board.get("ita")).toEqual({
    id: "local-ita",
    name: "Instituto Tecnológico de Aeronáutica",
    short_name: "ITA",
  });
  expect(board.get("uel")).toEqual({
    id: "local-uel",
    name: "Nome revisado pela equipe",
    short_name: "UEL local",
  });
  expect(board.get("instituicao-local")).toMatchObject({ id: "local-nova" });

  const prompt = "ufpr-2022-fase-unica-compreensao-e-producao-de-texto";
  const saved = db.query("SELECT title FROM essay_prompts WHERE source_key=?");
  expect(saved.get(prompt)).toEqual({
    title: "Opinião individual e responsabilidade coletiva",
  });
  db.query("UPDATE essay_prompts SET title='Proposta revisada' WHERE source_key=?").run(
    prompt,
  );

  const key = "ita-2025-segunda-fase-matematica";
  const book = db.query("SELECT * FROM exams WHERE source_key=?").get(key);
  expect(book).toMatchObject({ question_count: 10, institution_id: "local-ita" });
  const questions = db
    .query(`SELECT q.number FROM questions q
    JOIN exams e ON e.id=q.exam_id WHERE e.source_key=? ORDER BY q.number`)
    .values(key);
  expect(questions.flat()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

  const first = key + "--1";
  const id = db
    .query<{ id: string }, [string]>("SELECT id FROM questions WHERE source_key=?")
    .get(first);
  expect(id).not.toBeNull();
  db.query("UPDATE questions SET statement_text='Revisada' WHERE source_key=?").run(
    first,
  );
  const selected = db
    .query<{ id: string }, []>("SELECT id FROM questions WHERE kind='objetiva' LIMIT 1")
    .get();
  expect(selected).not.toBeNull();
  const objective = selected?.id ?? "";
  db.query("DELETE FROM question_choices WHERE question_id=? AND letter='A'").run(
    objective,
  );
  db.query("DELETE FROM question_solutions WHERE question_id=?").run(objective);
  db.query("UPDATE questions SET has_solution=0 WHERE id=?").run(objective);

  const language = "uerj-2026-discursivo-espanhol-02";
  db.query(`UPDATE questions SET exam_id=(
    SELECT id FROM exams WHERE source_key='treino-ext--uerj-2026-2-fase'
  ) WHERE source_key=?`).run(language);
  restoreSample(db);
  db.exec(sql);
  checkSample(db);
  expect(saved.get(prompt)).toEqual({ title: "Proposta revisada" });
  const owner = db
    .query(`SELECT e.booklet FROM exams e
    JOIN questions q ON q.exam_id=e.id WHERE q.source_key=?`)
    .get(language);
  expect(owner).toMatchObject({ booklet: "Espanhol" });
  const after = db
    .query("SELECT id,statement_text FROM questions WHERE source_key=?")
    .get(first);
  expect(
    db
      .query("SELECT count(*) FROM question_choices WHERE question_id=? AND letter='A'")
      .values(objective),
  ).toEqual([[0]]);
  expect(
    db
      .query("SELECT count(*) FROM question_solutions WHERE question_id=?")
      .values(objective),
  ).toEqual([[0]]);
  expect(after).toEqual({ id: id?.id, statement_text: "Revisada" });
  expect(
    db
      .query(
        "SELECT count(*) FROM questions WHERE exam_id=(SELECT id FROM exams WHERE source_key=?)",
      )
      .values(key),
  ).toEqual([[10]]);
  checkRevisions(db, sql);
}, 120_000);

test("a importação integral inclui o suplemento quando solicitado", () => {
  using job = new Deployment();
  job.archive.institutions.push({ slug: "uerj", name: "UERJ", shortName: "UERJ" });
  job.archive.exams.push(sample);
  job.generate("--editions");
  const rows = readFileSync(join(job.out, "d1", "rows", "exams.ndjson"), "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  const keys = rows.map((row) => row.source_key);

  expect(new Set(keys).size).toBe(keys.length);
  expect(keys).toContain("ita-2025-segunda-fase-matematica");
  expect(keys).toContain(job.archive.exams[0]?.sourceKey);
  expect(rows.find((row) => row.source_key === sample.sourceKey)).toMatchObject({
    title: sample.title,
    source_url: sample.sourceUrl.split("#")[0],
    metadata: { ...sample.metadata, totalOriginal: 60, missingNumbers: [41] },
  });
  const prompts = readFileSync(
    join(job.out, "d1", "rows", "essay_prompts.ndjson"),
    "utf8",
  );
  expect(prompts).toContain("ufpr-2022-fase-unica-compreensao-e-producao-de-texto");
}, 30_000);
