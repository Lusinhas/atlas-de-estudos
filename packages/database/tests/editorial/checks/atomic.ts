import assert from "node:assert/strict";
import {
  EditorialInputError,
  editorialImport,
  editorialProjection,
} from "../../../src";
import { course, fixture } from "../examples";
import { revision } from "./revision";

export async function checkAtomic(db: D1Database) {
  const before = await revision(db);
  const rows = Array.from({ length: 20 }, (_, i) => ({
    ...course,
    id: crypto.randomUUID(),
    slug: `slug-${i}`,
    coverAssetId: i === 19 ? crypto.randomUUID() : null,
  }));

  await assert.rejects(editorialImport(db, "courses", rows), EditorialInputError);
  await assert.rejects(
    editorialImport(db, "course_study_orders", [
      { courseSlug: "arte", lessons: '["lesson-key","lesson-key"]' },
    ]),
    EditorialInputError,
  );
  await assert.rejects(
    editorialImport(db, "course_study_orders", [
      { courseSlug: "arte", lessons: '["x"]' },
    ]),
    EditorialInputError,
  );

  const audit = db.prepare("INSERT INTO admin_users (id) VALUES ('invalid')");
  await assert.rejects(editorialImport(db, "courses", [rows[0]], audit));
  const count = db.prepare("SELECT count(*) AS n FROM courses");
  assert.equal(await count.first("n"), 1);
  assert.deepEqual(await revision(db), before);

  await assert.rejects(
    editorialImport(db, "training_items", [
      { ...fixture.training_items[0], lessonId: null },
    ]),
    EditorialInputError,
  );
  await assert.rejects(
    editorialImport(db, "courses", [{ ...course, id: "abc" }]),
    EditorialInputError,
  );
  await assert.rejects(
    editorialImport(db, "courses", [{ ...course, area: "x" }]),
    EditorialInputError,
  );
  assert.throws(() => editorialProjection("vault_records"), EditorialInputError);
  await assert.rejects(editorialImport(db, "__proto__", []), EditorialInputError);
  await assert.rejects(
    editorialImport(db, "courses", [course, course]),
    EditorialInputError,
  );
  await assert.rejects(
    editorialImport(db, "training_items", [
      { ...fixture.training_items[0], position: "3" },
    ]),
    EditorialInputError,
  );
}
