import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { catalogDatabaseTest as test } from "../../inputs/bun";
import { writeFileSync } from "node:fs";
import { Deployment, migrate } from "../fixtures";
import { read } from "../history/source";
import { restore } from "../solutions/fixture";
import { incremental, scenario } from "./fixture";

test("as duas origens conservam os ids e a edição do professor", () => {
  using job = new Deployment();
  const { review, cwd, path } = scenario(job);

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
