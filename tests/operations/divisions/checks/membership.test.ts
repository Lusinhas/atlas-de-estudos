import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { catalogDatabaseTest as test } from "../../../inputs/bun";
import { migrate } from "../../fixtures";
import { dividedSource, seedDivision } from "../fixtures";

test("a edição incremental retoma a ordem e os vínculos sem duplicação", () => {
  const { job, pair, parent, child, next } = dividedSource();
  using archive = job;
  using db = new Database(":memory:");
  migrate(db);
  seedDivision(db, pair);
  archive.increment(db);
  db.query("DELETE FROM course_lessons WHERE lesson_id=?").run(child.id);
  db.query("DELETE FROM lessons WHERE id=?").run(child.id);
  db.query("UPDATE lessons SET position=5 WHERE source_key=?").run(next);
  const original = pair.before[0];
  db.query("UPDATE lessons SET title=?,content=?,subtitle=?,kind=? WHERE id=?").run(
    original.title,
    JSON.stringify(original.content),
    (original.subtitle === undefined ? parent.subtitle : original.subtitle) ?? null,
    original.kind ?? parent.kind,
    parent.id,
  );
  db.query("INSERT INTO course_study_orders VALUES(?,?)").run(
    pair.course,
    JSON.stringify([parent.sourceKey, next]),
  );

  db.exec(`CREATE TEMP TRIGGER interrupt_membership BEFORE INSERT ON course_lessons
    BEGIN SELECT RAISE(ABORT,'interrupção'); END;`);
  expect(() => archive.increment(db)).toThrow("interrupção");
  expect(db.query("SELECT title FROM lessons WHERE id=?").values(child.id)).toEqual([
    [child.title],
  ]);

  db.exec("DROP TRIGGER interrupt_membership");
  archive.increment(db);
  archive.increment(db);

  const order = db.query("SELECT lessons FROM course_study_orders").values()[0]?.[0];
  expect(JSON.parse(String(order))).toEqual([parent.sourceKey, child.sourceKey, next]);
  expect(db.query("SELECT position FROM lessons ORDER BY position").values()).toEqual([
    [4],
    [5],
    [6],
  ]);
}, 120_000);

test("reconcilia todas as associações preservando os intervalos de posição", () => {
  const { job, pair, parent, child, next } = dividedSource();
  using archive = job;
  using db = new Database(":memory:");
  migrate(db);
  seedDivision(db, pair);
  archive.increment(db);
  db.exec(`INSERT INTO courses(id,slug,title,area,description,level,position,created_at)
    VALUES('outro','outro','Outro','exatas','','livre',5,'2020-01-01')`);
  const append = db.query("INSERT INTO course_lessons VALUES('outro',?,?)");
  const nextLesson = db
    .query<{ id: string }, [string]>("SELECT id FROM lessons WHERE source_key=?")
    .get(next);

  if (!nextLesson) {
    throw new Error("A aula posterior está ausente na base de teste.");
  }

  append.run(parent.id, 10);
  append.run(nextLesson.id, 20);

  archive.increment(db);

  expect(
    db
      .query(
        "SELECT lesson_id,position FROM course_lessons WHERE course_id='outro' " +
          "ORDER BY position",
      )
      .values(),
  ).toEqual([
    [parent.id, 10],
    [child.id, 11],
    [nextLesson.id, 20],
  ]);
}, 120_000);
