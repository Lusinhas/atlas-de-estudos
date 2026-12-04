import type { Database } from "bun:sqlite";
import { expect } from "bun:test";

export function checkRevisions(db: Database, sql: string) {
  const question = db
    .query("SELECT id,metadata FROM questions WHERE source_key=?")
    .get("uerj-2025-qualificacao-1-06") as { id: string; metadata: string };
  const missing = db.query("SELECT count(*) FROM question_choices WHERE question_id=?");
  const restore = db.query("UPDATE questions SET metadata=? WHERE id=?");
  const fields = JSON.parse(question.metadata);
  db.query("DELETE FROM question_choices WHERE question_id=?").run(question.id);
  db.query("DELETE FROM question_solutions WHERE question_id=?").run(question.id);
  const old = { ...fields, contentHash: "anterior", atlasPendingEdition: "anterior" };
  restore.run(JSON.stringify(old), question.id);

  const changes = db.query("SELECT total_changes()").values();
  expect(() => db.exec(sql)).toThrow(/Reaplique a revisão interrompida/);
  expect(db.query("SELECT total_changes()").values()).toEqual(changes);
  expect(missing.values(question.id)).toEqual([[0]]);

  const matching = { ...fields, atlasPendingEdition: fields.contentHash };
  restore.run(JSON.stringify(matching), question.id);
  db.exec(sql);
  expect(missing.values(question.id)).toEqual([[4]]);
  expect(
    db
      .query("SELECT count(*) FROM question_solutions WHERE question_id=?")
      .values(question.id),
  ).toEqual([[1]]);
  expect(
    db
      .query("SELECT metadata->>'$.atlasPendingEdition' FROM questions WHERE id=?")
      .values(question.id),
  ).toEqual([[null]]);
}
