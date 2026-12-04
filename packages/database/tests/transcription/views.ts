import assert from "node:assert/strict";

const verified = '{"transcription":{"status":"verified"}}';

export async function checkStudentViews(db: D1Database) {
  const question = crypto.randomUUID();
  const prompt = crypto.randomUUID();
  await db.batch([
    db
      .prepare(`INSERT INTO questions
      (id,exam_id,number,statement,metadata,created_at)
      VALUES (?,'fixture',1,'[]','{}','now')`)
      .bind(question),
    db
      .prepare(`INSERT INTO essay_prompts(id,slug,year,title,theme,context,created_at)
      VALUES (?,'teste-transcricao',2026,'Texto','Mapa','[]','now')`)
      .bind(prompt),
  ]);

  for (const [table, id] of [
    ["questions", question],
    ["essay_prompts", prompt],
  ] as const) {
    const raw = db.prepare(`SELECT rowid AS rowid,* FROM ${table} WHERE id=?`).bind(id);
    const visible = db.prepare(`SELECT * FROM student_${table} WHERE id=?`).bind(id);
    const save = db.prepare(`UPDATE ${table} SET metadata=? WHERE id=?`);

    assert.equal(await visible.first(), null);
    await save.bind(verified, id).run();
    const original = await raw.first();
    assert.ok(original);
    assert.equal(typeof original.rowid, "number");
    assert.deepEqual(await visible.first(), original);

    await save.bind('{"transcription":{"status":"pending"}}', id).run();
    assert.equal(await visible.first(), null);
    assert.equal((await raw.first())?.rowid, original.rowid);
  }
}
