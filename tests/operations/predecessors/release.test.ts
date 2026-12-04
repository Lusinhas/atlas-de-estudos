import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { writeFileSync } from "node:fs";
import { Deployment, migrate, writeSource } from "../fixtures";
import { read } from "../history/source";
import { restore } from "../solutions/fixture";
import { generate, incremental, scenario } from "./fixture";

test("as duas origens conservam os ids e a edição do professor", () => {
  using job = new Deployment();
  const { review, cwd, path } = scenario(job);
  job.generate("--local");
  using db = new Database(":memory:");
  migrate(db);
  job.apply(db);

  const { previous, ...base } = review;
  const fixed = incremental(job, cwd);
  const options = db.query("SELECT id FROM question_choices ORDER BY id");
  const ids = options.values();
  db.exec("SAVEPOINT raw");
  db.exec(fixed);
  const updated = read(db, review.key);
  expect(updated.steps).toEqual(review.solution.original.steps);
  expect(updated.status).toBe("verified");
  db.exec("ROLLBACK TO raw");
  restore(db, updated.id, previous.solution);
  db.exec(fixed);
  expect(read(db, review.key)).toEqual(updated);
  db.exec("ROLLBACK TO raw");
  writeFileSync(
    path,
    JSON.stringify([
      {
        ...base,
        original: previous.body,
        solution: { before: base.solution.before, original: previous.solution },
      },
    ]),
  );
  db.exec(incremental(job, cwd));
  expect(read(db, review.key).steps).toEqual(previous.solution.steps);

  db.exec("SAVEPOINT previous");
  restore(db, updated.id, base.solution.before);
  db.exec(fixed);
  expect(read(db, review.key)).toEqual(updated);
  db.exec("ROLLBACK TO previous");
  db.exec(fixed);
  db.exec(fixed);
  expect(read(db, review.key)).toEqual(updated);
  expect(options.values()).toEqual(ids);
  const visible = db.query(
    "SELECT statement FROM student_questions WHERE source_key=?",
  );
  expect(JSON.parse(String(visible.values(review.key)[0]?.[0]))).toEqual(
    review.original.statement,
  );

  restore(db, updated.id, { ...previous.solution, author: "Professora" });
  db.exec(fixed);
  expect(read(db, review.key)).toMatchObject({
    author: "Professora",
    status: null,
    steps: previous.solution.steps,
  });
  expect(visible.get(review.key)).toBeNull();
});

test("a carga integral reconhece o estado anterior em outra ordem JSON", () => {
  using job = new Deployment();
  const { review, question, cwd } = scenario(job);
  job.generate("--local");
  const original = review.solution.original;
  const reordered = [
    { text: String.raw`Resolu\u00e7\u00e3o`, role: "body", type: "paragraph" },
  ];
  Object.assign(question, review.previous.body, {
    solution: { ...review.previous.solution, steps: reordered },
  });
  writeSource(job.archive);
  const result = generate(job, cwd, true);
  expect(result.exitCode, result.stderr.toString()).toBe(0);
  const rows = job.rows<{ steps: unknown; author: string }>("question_solutions");
  expect(rows).toContainEqual(expect.objectContaining({ steps: original.steps }));
  using db = new Database(":memory:");
  migrate(db);
  job.apply(db);
  expect(read(db, review.key)).toMatchObject({
    status: "verified",
    steps: original.steps,
  });
});
