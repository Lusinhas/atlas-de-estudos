import assert from "node:assert/strict";

export function revision(db: D1Database) {
  return db
    .prepare("SELECT generation,version FROM export_revision WHERE id=1")
    .first<{ generation: string; version: number }>();
}

export async function checkRevision(db: D1Database, migrations: string[]) {
  const before = await revision(db);
  assert.match(before?.generation ?? "", /^[a-f0-9]{32}$/u);
  assert.ok(before && before.version > 0);
  const install = migrations.filter((sql) => sql.includes("export_revision"));
  await db.batch(install.map((sql) => db.prepare(sql)));

  await db
    .prepare(`INSERT INTO vaults(id,auth_hash,created_at,last_seen_at)
    VALUES ('private','private','now','now')`)
    .run();
  assert.deepEqual(await revision(db), before);
  await db.prepare("DELETE FROM vaults WHERE id='private'").run();
  assert.deepEqual(await revision(db), before);

  await db.prepare(`UPDATE institutions SET name=name||'!' WHERE slug='enem'`).run();
  const updated = await revision(db);
  assert.equal(updated?.generation, before.generation);
  assert.equal(updated?.version, before.version + 1);

  await db.prepare("DELETE FROM institutions WHERE slug='enem'").run();
  assert.equal((await revision(db))?.version, before.version + 2);
}
