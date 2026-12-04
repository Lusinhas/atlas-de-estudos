import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { Deployment, migrate } from "../fixtures";
import { correctedQuestion } from "./fixture";

test("a carga só publica a correção completa e preserva uma edição durante a retomada", () => {
  using job = new Deployment();
  const { review, choice } = correctedQuestion(job);
  job.generate("--local", "--editions");
  using db = new Database(":memory:");
  migrate(db);
  const files = job.sql();
  const inspection = files.pop();

  if (!inspection) {
    throw new Error("Falta a conferência final.");
  }

  for (const sql of files) {
    db.exec(sql);
  }

  const key = review.key;
  const visible = db.query("SELECT id FROM student_questions WHERE source_key=?");
  const sql = "SELECT id FROM questions WHERE source_key=?";
  const id = String(db.query(sql).values(key)[0]?.[0]);
  expect(id).not.toBe("undefined");
  expect(visible.get(key)).toBeNull();
  db.exec(inspection);
  expect(visible.get(key)).toEqual({ id });

  const label = choice.letter;
  const content = JSON.stringify([{ type: "paragraph", text: "Revisão do professor" }]);
  const select = db.query<{ content: string }, [string, string]>(
    "SELECT content FROM question_choices WHERE question_id=? AND letter=?",
  );
  const edit = db.query(
    "UPDATE question_choices SET content=? WHERE question_id=? AND letter=?",
  );
  const { before } = review;
  db.query("UPDATE questions SET statement=?,context=?,answer=? WHERE id=?").run(
    JSON.stringify(before.statement),
    JSON.stringify(before.context),
    before.answer,
    id,
  );

  for (const item of before.choices) {
    edit.run(JSON.stringify(item.content), id, item.letter);
  }

  db.exec("CREATE TEMP TABLE interruption (id TEXT, letter TEXT)");
  db.query("INSERT INTO interruption VALUES (?, ?)").run(id, label);
  db.exec(`CREATE TEMP TRIGGER stop_update BEFORE UPDATE ON question_choices
    WHEN EXISTS(SELECT 1 FROM interruption WHERE id=NEW.question_id AND letter=NEW.letter)
    BEGIN SELECT RAISE(ABORT,'queda'); END`);
  expect(() => db.exec(inspection)).toThrow("queda");
  expect(visible.get(key)).toBeNull();
  db.exec("DROP TRIGGER stop_update");
  edit.run(content, id, label);
  job.apply(db);
  expect(visible.get(key)).toBeNull();
  expect(select.get(id, label)).toEqual({ content });

  edit.run(JSON.stringify(choice.content), id, label);
  db.exec(inspection);
  expect(visible.get(key)).toEqual({ id });
  const approved = select.get(id, label);
  const original = review.original.choices.find((entry) => entry.letter === label);
  expect(JSON.parse(approved?.content ?? "null")).toEqual(original?.content);
  db.exec(inspection);
  expect(select.get(id, label)).toEqual(approved);
}, 120_000);
