import { readdir } from "node:fs/promises";
import { join } from "node:path";

import { root } from "@scripts/local/config";
import type { Miniflare } from "@scripts/node_modules/miniflare";

const directory = join(root, "services/backend/migrations");
let files: ReturnType<typeof read> | undefined;

async function read() {
  const [{ unstable_splitSqlQuery }, files] = await Promise.all([
    import("@scripts/node_modules/wrangler"),
    readdir(directory),
  ]);
  const names = files.filter((name) => name.endsWith(".sql")).sort();

  return Promise.all(
    names.map(async (name) => ({
      name,
      statements: unstable_splitSqlQuery(await Bun.file(join(directory, name)).text()),
    })),
  );
}

export async function migrate(db: Awaited<ReturnType<Miniflare["getD1Database"]>>) {
  files ??= read();
  await db
    .prepare(`CREATE TABLE d1_migrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)`)
    .run();

  for (const { name, statements } of await files) {
    const record = db.prepare("INSERT INTO d1_migrations(name) VALUES(?)").bind(name);
    await db.batch([...statements.map((sql) => db.prepare(sql)), record]);
  }
}
