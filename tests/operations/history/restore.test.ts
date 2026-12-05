import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { catalogDatabaseTest as test } from "../../inputs/bun";
import { Deployment, migrate } from "../fixtures";
import { generate } from "../solutions/fixture";
import { external, read } from "./source";

test("A edição incremental preserva a resolução de terceiros no histórico antes da troca", () => {
  using job = new Deployment();
  const { review, older, proposed } = external(job);
  using db = new Database(":memory:");
  migrate(db);

  job.apply(db);
  const files = generate(job);
  const apply = () => {
    for (const file of files) {
      db.exec(file);
    }
  };
  const row = read(db, review.key);

  db.query("UPDATE question_solutions SET author='Alteração posterior' WHERE id=?").run(
    row.id,
  );
  apply();
  expect(read(db, review.key)).toMatchObject({
    author: "Alteração posterior",
    history: null,
    status: "pending",
  });
  db.query("UPDATE question_solutions SET author=? WHERE id=?").run(
    older.author,
    row.id,
  );
  db.query(
    "UPDATE questions SET metadata=json_set(metadata,'$.solutionHistory',?) WHERE id=?",
  ).run("Campo reservado pelo editor", row.question);
  apply();
  expect(read(db, review.key)).toMatchObject({
    kind: "externo",
    history: "Campo reservado pelo editor",
  });
  db.query(
    "UPDATE questions SET metadata=json_remove(metadata,'$.solutionHistory') WHERE id=?",
  ).run(row.question);

  db.exec("CREATE TEMP TABLE interrupted(id TEXT)");
  db.query("INSERT INTO interrupted VALUES (?)").run(row.id);
  db.exec(`CREATE TEMP TRIGGER pause_replacement BEFORE UPDATE ON question_solutions
    WHEN OLD.id IN (SELECT id FROM interrupted) BEGIN SELECT RAISE(ABORT,'interrompida'); END`);
  expect(apply).toThrow("interrompida");
  const archived = [
    { id: row.id, questionId: row.question, createdAt: row.created, solution: older },
  ];
  const interrupted = read(db, review.key);
  expect(interrupted.history).toEqual(archived);
  expect(interrupted).toMatchObject({ kind: older.kind });
  expect(interrupted.status).not.toBe("verified");

  db.exec("DROP TRIGGER pause_replacement");
  apply();
  const final = read(db, review.key);
  expect(final).toMatchObject({
    id: row.id,
    kind: "editorial",
    author: proposed.author,
    history: archived,
    status: "verified",
    note: "Anotação editorial",
    steps: proposed.steps,
  });
  apply();
  expect(read(db, review.key)).toEqual(final);
}, 150_000);
