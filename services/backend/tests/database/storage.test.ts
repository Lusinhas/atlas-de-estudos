import { Database } from "bun:sqlite";
import { afterEach, beforeEach, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";

let db: Database;

beforeEach(() => {
  db = new Database(":memory:");
  db.run("PRAGMA foreign_keys=ON");
  const location = new URL("../../migrations/", import.meta.url);

  for (const file of readdirSync(location).sort()) {
    db.run(readFileSync(new URL(file, location), "utf8"));
  }
  db.run("INSERT INTO institutions VALUES ('board','atlas','Atlas','Atlas','2026')");
  const exam = db.prepare(
    "INSERT INTO exams(id,source_key,institution_id,year,phase,booklet,kind,title," +
      "metadata,created_at) " +
      "VALUES(?,?,'board',2026,'1ª fase',?,'vestibular',?,'{}','2026')",
  );
  exam.run("main", "original", "A", "Caderno A");
  exam.run("other", "variant", "B", "Caderno B");

  const metadata = JSON.stringify({
    transcription: { status: "verified" },
    occurrences: [{ examSourceKey: "variant", number: 7, code: "07", answer: "D" }],
  });
  db.query(
    "INSERT INTO questions(id,exam_id,number,statement,statement_text,answer," +
      "metadata,created_at) VALUES('item','main',2,'[]','Medir frações','C',?,'2026')",
  ).run(metadata);
});

afterEach(() => db.close());

test("cada caderno preserva a numeração e o gabarito da ocorrência", () => {
  const rows = db
    .query("SELECT examId,number,answer FROM atlas_membership ORDER BY examId")
    .all();
  expect(rows).toEqual([
    { examId: "main", number: 2, answer: "C" },
    { examId: "other", number: 7, answer: "D" },
  ]);
  expect(() => db.run("DELETE FROM exams WHERE id='main'")).toThrow();
});

test("o índice acompanha edições e exclusões de questões", () => {
  const count = (word: string) =>
    db.query("SELECT count(*) FROM questions_terms WHERE questions_terms MATCH ?")
      .values(word)[0]?.[0];
  expect(count("fracoes")).toBe(1);

  db.run("UPDATE questions SET statement_text='Escala cartográfica' WHERE id='item'");
  expect(count("fracoes")).toBe(0);
  expect(count("cartografica")).toBe(1);

  db.run("DELETE FROM questions WHERE id='item'");
  expect(count("cartografica")).toBe(0);
});

test("a edição de uma alternativa invalida a revisão de correção", () => {
  const insert = db.prepare(
    "INSERT INTO question_choices(id,question_id,letter,content,position) " +
      "VALUES(?,'item',?,'[]',?)",
  );
  insert.run("first", "C", 0);
  insert.run("second", "D", 1);
  const revision = () =>
    db.query("SELECT revision FROM atlas_simulation WHERE id='item'").values()[0]?.[0];
  const old = revision();

  db.run("UPDATE question_choices SET content='[1]' WHERE id='second'");
  expect(revision()).toBeString();
  expect(revision()).not.toBe(old);
  db.run("UPDATE questions SET metadata='{}' WHERE id='item'");
  expect(revision()).toBeUndefined();
});

test("a questão contestada continua legível e sai das atividades com nota", () => {
  db.run(`
    INSERT INTO question_choices(id,question_id,letter,content,position)
       VALUES('right','item','C','[]',0),('other','item','B','[]',1);
  `);
  const size = (view: string) =>
    db.query(`SELECT count(*) FROM ${view} WHERE id='item'`).values()[0]?.[0];
  expect(size("atlas_answer_key")).toBe(1);
  for (const path of ["$.keyDisputed", "$.transcription.keyDisputed"]) {
    db.query("UPDATE questions SET metadata=json_set(metadata, ?, 1)").run(path);
    expect(size("atlas_answer_key")).toBe(0);
    expect(size("atlas_simulation")).toBe(0);
    expect(size("atlas_question")).toBe(1);
    db.query("UPDATE questions SET metadata=json_remove(metadata, ?)").run(path);
  }
  expect(size("atlas_simulation")).toBe(1);
});
