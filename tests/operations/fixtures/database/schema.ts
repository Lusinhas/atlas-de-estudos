import type { Database } from "bun:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const data = resolve(import.meta.dir, "../../../../packages/database/data");

export function migrate(database: Database) {
  const root = join(data, "migrations");
  const paths = readdirSync(root)
    .filter((path) => path.endsWith(".sql"))
    .sort();

  for (const path of paths) {
    database.exec(readFileSync(join(root, path), "utf8"));
  }
}

export function seedDatabase(database: Database) {
  database.exec(readFileSync(join(data, "seed.sql"), "utf8"));
}
