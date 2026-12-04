import assert from "node:assert/strict";
import { Database } from "../../src";
import { checkEditorial } from "../editorial";
import { checkGenerations } from "../media";
import { checkStudentViews } from "../transcription";

interface Bindings {
  DB: D1Database;
  MIGRATIONS: string[];
  ADMIN: string;
}

interface Institution {
  slug: string;
}

export default {
  async test(_controller: unknown, env: Bindings) {
    const { DB, MIGRATIONS, ADMIN } = env;
    await DB.batch(MIGRATIONS.map((query) => DB.prepare(query)));

    const database = new Database(DB);
    await checkPage(database);
    await checkQuestionOrder(database);
    await checkBindings(database);
    await checkRollback(database);
    await checkAccount(DB, ADMIN);
    await checkEditorial(DB, MIGRATIONS);
    await checkGenerations(DB);
    await checkStudentViews(DB);
  },
};

async function checkPage(database: Database) {
  const base = "FROM institutions WHERE slug LIKE ?";
  const items = `SELECT slug ${base} ORDER BY slug LIMIT ? OFFSET ?`;
  const count = `SELECT count(*) ${base}`;
  const page = await database.window<Institution>({
    items: { sql: items, values: ["f%", 2, 0] },
    count: { sql: count, values: ["f%"] },
  });
  const next = await database.window<Institution>({
    items: { sql: items, values: ["f%", 2, 10] },
    count: { sql: count, values: ["f%"] },
  });

  assert.deepEqual(page, { items: [{ slug: "famema" }, { slug: "famerp" }], total: 3 });
  assert.deepEqual(next, { items: [], total: 3 });
  await assert.rejects(
    database.window({
      items: { sql: items, values: ["f%", 2, 0] },
      count: { sql: "SELECT 'zero' AS n", values: [] },
    }),
    /contagem inválida/,
  );
}

async function checkQuestionOrder(database: Database) {
  const plan = await database.all<{ detail: string }>(
    `EXPLAIN QUERY PLAN SELECT rowid FROM questions
     ORDER BY created_at DESC, id ASC LIMIT ? OFFSET ?`,
    [24, 24],
  );
  const steps = plan.map((row) => row.detail).join("\n");

  assert.match(steps, /COVERING INDEX questions_chronology_idx/);
  assert.doesNotMatch(steps, /TEMP B-TREE/);
}

async function checkBindings(database: Database) {
  const sql = "SELECT slug FROM institutions WHERE slug=?";
  const missing = await database.first<Institution>(sql, ["outro"]);
  const found = await database.first<Institution>(sql, ["unicamp"]);
  const rows = await database.all<Institution>("SELECT slug FROM institutions");

  assert.equal(missing, null);
  assert.deepEqual(found, { slug: "unicamp" });
  assert.equal(rows.length, 8);
}

async function checkRollback(database: Database) {
  const target = " WHERE slug='fuvest'";
  const read = `SELECT name FROM institutions${target}`;
  const before = await database.first(read);

  await assert.rejects(
    database.window({
      items: { sql: `UPDATE institutions SET name='Descartar'${target}`, values: [] },
      count: { sql: "SELECT count(*) FROM missing_table", values: [] },
    }),
  );
  assert.deepEqual(await database.first(read), before);
}

async function checkAccount(db: D1Database, admin: string) {
  await db.prepare(admin).run();
  const result = await db.prepare("SELECT username, disabled FROM admin_users").first();

  assert.deepEqual(result, { username: "d'água", disabled: 0 });
  await assert.rejects(db.prepare(admin).run(), /UNIQUE/);
}
