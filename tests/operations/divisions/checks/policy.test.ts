import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { catalogDatabaseTest as test } from "../../../inputs/bun";
import { migrate } from "../../fixtures";
import { dividedSource, seedDivision } from "../fixtures";

test("preserva edição anterior sem deslocar a navegação nem criar a filha", () => {
  const { job, pair, parent, child, next } = dividedSource();
  using archive = job;
  using db = new Database(":memory:");
  migrate(db);
  seedDivision(db, pair);
  archive.increment(db);
  db.query("DELETE FROM course_lessons WHERE lesson_id=?").run(child.id);
  db.query("DELETE FROM lessons WHERE id=?").run(child.id);
  db.query("UPDATE lessons SET content='[]' WHERE id=?").run(parent.id);
  db.query("UPDATE lessons SET position=5 WHERE source_key=?").run(next);
  db.query("UPDATE course_lessons SET position=4 WHERE lesson_id<>?").run(parent.id);

  archive.increment(db);
  expect(db.query("SELECT count(*) FROM lessons WHERE id=?").values(child.id)).toEqual([
    [0],
  ]);
  expect(db.query("SELECT content FROM lessons WHERE id=?").values(parent.id)).toEqual([
    ["[]"],
  ]);
  expect(
    db.query("SELECT position FROM lessons WHERE source_key=?").values(next),
  ).toEqual([[5]]);
  expect(
    db.query("SELECT position FROM course_lessons ORDER BY position").values(),
  ).toEqual([[3], [4]]);
}, 120_000);

test("subtítulo e tipo editados antes da divisão bloqueiam a substituição", () => {
  const { job, pair, parent, child } = dividedSource();
  using archive = job;
  using db = new Database(":memory:");
  migrate(db);
  seedDivision(db, pair);
  archive.increment(db);
  const before = { ...pair.before[0]!, subtitle: "Descrição autorizada", kind: "base" };
  db.query("DELETE FROM course_lessons WHERE lesson_id=?").run(child.id);
  db.query("DELETE FROM lessons WHERE id=?").run(child.id);
  db.query("UPDATE lessons SET title=?,content=? WHERE id=?").run(
    before.title,
    JSON.stringify(before.content),
    parent.id,
  );
  const version = { ...pair, before: [before] };
  archive.catalog(version);
  const update = db.query("UPDATE lessons SET subtitle=?,kind=? WHERE id=?");

  for (const [subtitle, kind] of [
    ["Minha descrição", "base"],
    [before.subtitle, "sub"],
  ]) {
    update.run(subtitle!, kind!, parent.id);

    archive.increment(db);

    expect(db.query("SELECT title FROM lessons WHERE id=?").values(parent.id)).toEqual([
      [before.title],
    ]);
    expect(
      db.query("SELECT count(*) FROM lessons WHERE id=?").values(child.id),
    ).toEqual([[0]]);
  }

  update.run(before.subtitle, before.kind, parent.id);

  archive.increment(db);

  expect(db.query("SELECT title FROM lessons WHERE id=?").values(child.id)).toEqual([
    [child.title],
  ]);
}, 120_000);
