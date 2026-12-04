import assert from "node:assert/strict";
import { editorialImport, editorialProjection, editorialSections } from "../../../src";
import { fixture, seedLesson, seedQuestions } from "../examples";
import { revision } from "./revision";

export async function checkRoundTrip(db: D1Database) {
  await seedLesson(db);
  await seedQuestions(db);
  const original = await revision(db);
  assert.ok(original);

  for (const section of editorialSections) {
    const rows = fixture[section];
    const stats = await editorialImport(db, section, rows);
    const { table, key, record } = editorialProjection(section);
    const value = await db
      .prepare(`SELECT ${record} FROM ${table} x ORDER BY ${key}`)
      .first<string>(record);

    assert.deepEqual(stats, { created: 1, updated: 0 });
    assert.ok(value);
    const restored = JSON.parse(value);
    assert.deepEqual(restored, rows[0]);

    const replay = await editorialImport(db, section, [restored]);
    assert.deepEqual(replay, { created: 0, updated: 1 });
  }

  assert.equal(
    (await revision(db))?.version,
    original.version + editorialSections.length,
  );
}
