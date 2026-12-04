import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { migrate } from "../../fixtures";
import { dividedSource } from "../fixtures";

test("a carga integral preserva identidades, posições e edições na repetição", () => {
  const { job, parent, child, next } = dividedSource();
  using archive = job;
  using db = new Database(":memory:");
  migrate(db);
  archive.generate("--local", "--replace", "--editions");
  archive.apply(db);
  const read = db.query("SELECT source_key, position FROM lessons ORDER BY position");
  expect(read.values()).toEqual([
    [parent.sourceKey, 4],
    [child.sourceKey, 5],
    [next, 6],
  ]);
  const links = db.query("SELECT position FROM course_lessons ORDER BY position");
  expect(links.values()).toEqual([[3], [4], [5]]);

  db.query("UPDATE lessons SET title='Revisão pessoal',content='[]' WHERE id=?").run(
    child.id,
  );
  db.query("UPDATE lessons SET title='Título pessoal' WHERE id=?").run(parent.id);
  archive.apply(db);
  expect(read.values()).toEqual([
    [parent.sourceKey, 4],
    [child.sourceKey, 5],
    [next, 6],
  ]);
  expect(
    db.query("SELECT title,content FROM lessons WHERE id=?").values(child.id),
  ).toEqual([["Revisão pessoal", "[]"]]);
  expect(db.query("SELECT title FROM lessons WHERE id=?").values(parent.id)).toEqual([
    ["Título pessoal"],
  ]);
  expect(links.values()).toEqual([[3], [4], [5]]);
}, 120_000);

test("a base sem suplemento preserva a divisão e a mídia instaladas", () => {
  const { job, parent, child, next } = dividedSource();
  using archive = job;
  using db = new Database(":memory:");
  migrate(db);
  archive.generate("--local", "--replace");
  archive.apply(db);
  const count = db.query("SELECT count(*) FROM lessons WHERE id=?");
  expect(count.values(child.id)).toEqual([[0]]);
  const source = db.query("SELECT title FROM lessons WHERE id=?");
  expect(source.values(parent.id)).not.toEqual([[parent.title]]);

  archive.increment(db);
  expect(count.values(child.id)).toEqual([[1]]);
  expect(source.values(parent.id)).toEqual([[parent.title]]);
  const figures = db.query(`SELECT a.key FROM lessons l,json_tree(l.content) j
    JOIN assets a ON j.atom=a.key WHERE l.id=? AND j.key='key' ORDER BY a.key`);
  const keys = figures.values(child.id);
  expect(keys.length).toBeGreaterThan(0);

  archive.apply(db);
  expect(source.values(parent.id)).toEqual([[parent.title]]);
  expect(figures.values(child.id)).toEqual(keys);
  expect(db.query("SELECT source_key FROM lessons ORDER BY position").values()).toEqual(
    [[parent.sourceKey], [child.sourceKey], [next]],
  );
  expect(
    db.query("SELECT count(*) FROM course_lessons WHERE lesson_id=?").values(child.id),
  ).toEqual([[1]]);
}, 120_000);
