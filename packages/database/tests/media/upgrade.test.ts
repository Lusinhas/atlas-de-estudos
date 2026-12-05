import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { databaseTest as test } from "../../../../tests/inputs/bun";
import { migrationStatements } from "../runtime/migrations";

test("a migração mantém a chave física original dos assets antigos e do deploy", () => {
  using db = new Database(":memory:");
  const migrations = migrationStatements();
  const upgrade = migrations.findIndex((sql) => sql.includes("ADD COLUMN object_key"));
  expect(upgrade).toBeGreaterThan(0);
  db.exec(migrations.slice(0, upgrade).join("\n"));

  const insert = `INSERT INTO assets(id,key,bucket,mime,created_at)
    VALUES (?,?, 'media','image/webp','now')`;
  db.run(insert, ["first", "first.webp"]);
  db.exec(migrations.slice(upgrade).join("\n"));
  db.run(insert, ["second", "second.webp"]);
  const result = db
    .query(
      "SELECT object_key,coalesce(object_key,key) AS location FROM assets ORDER BY id",
    )
    .all();

  expect(result).toEqual([
    { object_key: null, location: "first.webp" },
    { object_key: null, location: "second.webp" },
  ]);
  expect(db.query("SELECT count(*) AS n FROM asset_generations").get()).toEqual({
    n: 0,
  });
});
