import assert from "node:assert/strict";
import { editorialProjection } from "../../src";

const key = "tests/diagram.webp";
const location = "@atlas/replacement";
const asset = `INSERT INTO assets(id,key,bucket,mime,created_at,object_key)
  VALUES ('media-id',?,'media','image/webp','now',?)`;
const generation = `INSERT INTO asset_generations(key,location,retired,asset_id)
  VALUES (?,?,?,'media-id')`;
const lookup = "SELECT coalesce(object_key,key) AS location FROM assets WHERE key=?";
const pending = "WHERE asset_id='media-id' AND retired IS NOT NULL";

export async function checkGenerations(db: D1Database) {
  const legacy = db.prepare(asset).bind(key, null);
  const media = db.prepare("SELECT version FROM asset_catalog_revision WHERE id=1");
  const version = await media.first<number>("version");
  assert.ok(version !== null);
  await legacy.run();
  assert.equal(await db.prepare(lookup).bind(key).first("location"), key);
  assert.equal(await media.first("version"), version);

  await db.batch([
    db.prepare("DELETE FROM assets WHERE key=?").bind(key),
    db.prepare(generation).bind(key, location, key),
  ]);
  assert.equal(await media.first("version"), version + 1);
  await assert.rejects(legacy.run(), /media removal in progress/);

  await db.prepare(asset).bind(key, location).run();
  await db.prepare("UPDATE assets SET alt='Descrição' WHERE key=?").bind(key).run();
  assert.equal(await media.first("version"), version + 1);
  await db.prepare("UPDATE assets SET mime='image/png' WHERE key=?").bind(key).run();
  assert.equal(await media.first("version"), version + 2);
  const revert = db.prepare("UPDATE assets SET object_key=NULL WHERE key=?").bind(key);
  await assert.rejects(revert.run(), /media removal in progress/);
  assert.equal(await db.prepare(lookup).bind(key).first("location"), location);

  await checkHistory(db);
  assert.equal(await media.first("version"), version + 3);
  await checkIndexes(db);
}

async function checkHistory(db: D1Database) {
  const retired = db.prepare(`SELECT retired FROM asset_generations ${pending}`);
  assert.deepEqual((await retired.all()).results, [{ retired: key }]);
  assert.throws(() => editorialProjection("asset_generations"));
  const revision = db.prepare("SELECT version FROM export_revision WHERE id=1");
  const before = await revision.first("version");

  await assert.rejects(
    db.prepare(generation).bind(key, location, null).run(),
    /UNIQUE/,
  );
  await checkCleaners(db);
  assert.equal(await revision.first("version"), before);
  assert.equal(await retired.first(), null);
  assert.equal(await db.prepare(lookup).bind(key).first("location"), location);

  await db.prepare("UPDATE assets SET object_key=NULL WHERE key=?").bind(key).run();
  assert.equal(await db.prepare(lookup).bind(key).first("location"), key);
}

async function checkCleaners(db: D1Database) {
  const count = db.prepare(`SELECT cleaners FROM asset_generations ${pending}`);
  const begin = db.prepare(
    `UPDATE asset_generations SET cleaners=cleaners+1 ${pending}`,
  );
  const end = db.prepare(`UPDATE asset_generations SET cleaners=cleaners-1,
    retired=CASE WHEN cleaners=1 THEN NULL ELSE retired END ${pending}`);
  const reuse = db.prepare("UPDATE assets SET object_key=NULL WHERE key=?").bind(key);

  assert.equal(await count.first("cleaners"), 0);
  await db.batch([begin, begin, end]);
  assert.equal(await count.first("cleaners"), 1);
  await assert.rejects(reuse.run(), /media removal in progress/);
  await end.run();
}

async function checkIndexes(db: D1Database) {
  const table = "FROM asset_generations";
  const epoch = `SELECT location ${table} WHERE key=? ORDER BY sequence DESC LIMIT 1`;
  const latest = db.prepare(`EXPLAIN QUERY PLAN ${epoch}`).bind(key);
  const retired = db.prepare(`EXPLAIN QUERY PLAN SELECT sequence ${table} ${pending}`);

  assert.match(String(await latest.first("detail")), /asset_generations_key_idx/);
  assert.match(String(await retired.first("detail")), /asset_generations_retired_idx/);
}
