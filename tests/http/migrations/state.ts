import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

import { catalog } from "../fixtures/index.ts";

const directory = new URL("../../../services/backend/migrations/", import.meta.url);

export function migrations() {
  const database = new DatabaseSync(":memory:");

  try {
    verify(database);
    choiceRevisions(database);
  } finally {
    database.close();
  }
}

function verify(db: DatabaseSync) {
  apply(db);
  db.exec(readFileSync(catalog, "utf-8"));
  const before = snapshot(db);

  apply(db);
  assert.deepEqual(snapshot(db), before);
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);

  const revisions = "SELECT version FROM asset_catalog_revision WHERE id=1";
  const original = Number(db.prepare(revisions).get()?.version);
  db.exec("UPDATE assets SET bytes=bytes, object_key=object_key WHERE id='test-media'");
  assert.equal(db.prepare(revisions).get()?.version, original);
  db.exec("UPDATE assets SET bytes=bytes+1 WHERE id='test-media'");
  assert.equal(db.prepare(revisions).get()?.version, original + 1);

  const lookup = db.prepare("SELECT count(*) AS count FROM questions_fts(?)");
  const simulation = db.prepare(
    "SELECT version FROM simulation_versions WHERE question_id=?",
  );
  const version = simulation.get("test-q-new")?.version;
  assert.equal(lookup.get("polígonos")?.count, 2);
  db.exec(
    "UPDATE questions SET statement_text='Formas', statement='[1]' WHERE id='test-q-new'",
  );
  assert.equal(lookup.get("polígonos")?.count, 1);
  assert.equal(lookup.get("formas")?.count, 1);
  assert.ok(version);
  assert.notEqual(simulation.get("test-q-new")?.version, version);
}

function apply(db: DatabaseSync) {
  const files = readdirSync(directory)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    db.exec(readFileSync(new URL(file, directory), "utf-8"));
  }
}

function snapshot(db: DatabaseSync) {
  return {
    triggers: db
      .prepare("SELECT name FROM sqlite_schema WHERE type='trigger' ORDER BY name")
      .all(),
    revision: db.prepare("SELECT generation,version FROM export_revision").all(),
    questions: db.prepare("SELECT id FROM student_questions ORDER BY id").all(),
    assets: db.prepare("SELECT id,key,object_key FROM assets ORDER BY id").all(),
  };
}

function choiceRevisions(db: DatabaseSync) {
  db.exec(`
    CREATE TEMP TABLE simulated_updates (question_id TEXT);
    CREATE TEMP TRIGGER simulate_revision AFTER INSERT ON simulation_versions
    BEGIN
      INSERT INTO simulated_updates VALUES (new.question_id);
    END;
    CREATE TEMP TRIGGER simulate_updated_revision AFTER UPDATE ON simulation_versions
    BEGIN
      INSERT INTO simulated_updates VALUES (new.question_id);
    END;
  `);

  const updates = db.prepare(
    "SELECT question_id FROM simulated_updates ORDER BY question_id",
  );
  db.exec("UPDATE question_choices SET content='[1]' WHERE id='test-choice-a'");
  assert.deepEqual(
    updates.all().map((row) => row.question_id),
    ["test-q-new"],
  );

  db.exec("DELETE FROM simulated_updates");
  db.exec(
    "UPDATE question_choices SET question_id='test-q-old' WHERE id='test-choice-a'",
  );
  assert.deepEqual(
    updates.all().map((row) => row.question_id),
    ["test-q-new", "test-q-old"],
  );
}
