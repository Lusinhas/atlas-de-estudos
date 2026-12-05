import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { catalogDatabaseTest as test } from "../../inputs/bun";
import { writeFileSync } from "node:fs";
import { Deployment, migrate } from "../fixtures";
import { read } from "../history/source";
import { incremental, scenario } from "./fixture";

test("retoma a alternativa anterior e preserva conteúdo desconhecido", () => {
  using job = new Deployment();
  const { review, cwd, question } = scenario(job);
  const option = review.previous.body.choices[0];

  if (!option) {
    throw new Error("Falta a alternativa de teste.");
  }

  Object.assign(question, review.previous.body, { solution: review.previous.solution });

  using db = new Database(":memory:");
  migrate(db);
  job.apply(db);
  const sql = incremental(job, cwd);
  const prior = read(db, review.key);
  const changed = db.query(
    "UPDATE question_choices SET content=? WHERE question_id=? AND letter=?",
  );
  db.exec(`CREATE TEMP TRIGGER stop_option BEFORE UPDATE ON question_choices
    BEGIN SELECT RAISE(ABORT,'interrupção'); END`);
  expect(() => db.exec(sql)).toThrow("interrupção");
  db.exec("DROP TRIGGER stop_option");

  const protectedText = JSON.stringify([
    { text: "Revisão imprevista", type: "paragraph" },
  ]);
  changed.run(protectedText, prior.question, option.letter);
  db.exec(sql);
  expect(read(db, review.key).status).not.toBe("verified");
  const stored = db.query(
    "SELECT content FROM question_choices WHERE question_id=? AND letter=?",
  );
  expect(stored.values(prior.question, option.letter)).toEqual([[protectedText]]);

  changed.run(JSON.stringify(option.content), prior.question, option.letter);
  db.exec(sql);
  expect(read(db, review.key)).toMatchObject({
    id: prior.id,
    status: "verified",
    steps: review.solution.original.steps,
  });
});

test("exige o histórico externo para atualizar a resolução anterior", () => {
  using job = new Deployment();
  const { review, cwd, path, question, external } = scenario(job);
  const { previous, ...base } = review;
  const patch = { ...base.solution, before: external, archiveExternal: true };
  question.solution = external;

  using db = new Database(":memory:");
  migrate(db);
  job.apply(db);

  writeFileSync(
    path,
    JSON.stringify([
      {
        ...base,
        original: previous.body,
        solution: { ...patch, original: previous.solution },
      },
    ]),
  );
  db.exec(incremental(job, cwd));
  const staged = read(db, review.key);
  expect(staged.history).toHaveLength(1);
  writeFileSync(path, JSON.stringify([{ ...review, solution: patch }]));
  const sql = incremental(job, cwd);
  db.exec("SAVEPOINT archived");
  db.exec(sql);
  db.exec(sql);
  expect(read(db, review.key)).toMatchObject({
    id: staged.id,
    history: staged.history,
    status: "verified",
    steps: patch.original.steps,
  });

  db.exec("ROLLBACK TO archived");
  db.query(
    `UPDATE questions SET metadata=json_remove(metadata,'$.solutionHistory')
     WHERE id=?`,
  ).run(staged.question);
  db.exec(sql);
  const unverified = read(db, review.key);
  expect(unverified.status).not.toBe("verified");
  expect(unverified).toMatchObject({ history: null, steps: previous.solution.steps });
});
