import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { Deployment, migrate } from "../fixtures";

test("os lotes remotos respeitam 100 kB e só atualizam a linha que mudou", () => {
  using fixture = new Deployment();
  using db = new Database(":memory:");
  migrate(db);
  const name = "á".repeat(22_000);
  fixture.archive.subjects = ["historia", "b", "c", "d"].map((slug) => ({
    slug,
    name: slug === "d" ? "Último" : name,
    area: "Humanas",
    position: 1,
  }));

  fixture.generate();
  const sql = fixture.sql().flatMap((file) => file.trimEnd().split("\n"));
  expect(sql.every((line) => Buffer.byteLength(line) <= 100_000)).toBe(true);
  expect(sql.filter((line) => line.startsWith('INSERT INTO "subjects"'))).toHaveLength(
    2,
  );
  fixture.apply(db);
  expect(db.query("SELECT name FROM subjects WHERE slug='b'").get()).toEqual({ name });

  db.exec("CREATE TABLE changes(slug TEXT)");
  db.exec(`CREATE TRIGGER changed AFTER UPDATE ON subjects
    BEGIN INSERT INTO changes VALUES (new.slug); END`);
  fixture.apply(db);
  expect(db.query("SELECT * FROM changes").all()).toEqual([]);

  for (const row of fixture.archive.subjects) {
    if (row.slug === "d") {
      row.name = "Novo";
    }
  }

  fixture.generate();
  fixture.apply(db);
  expect(db.query("SELECT * FROM changes").all()).toEqual([{ slug: "d" }]);
  expect(db.query("SELECT name FROM subjects WHERE slug='d'").get()).toEqual({
    name: "Novo",
  });

  fixture.archive.subjects[0] = {
    name: "á".repeat(51_000),
    slug: "historia",
    area: "Humanas",
    position: 1,
  };
  expect(() => fixture.generate()).toThrow(/limite de 100 kB/);
});
