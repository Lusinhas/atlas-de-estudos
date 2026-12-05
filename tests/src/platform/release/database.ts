import { Database } from "bun:sqlite";
import { join } from "node:path";

import { root } from "@scripts/local/config";

export async function database() {
  const db = new Database(":memory:");
  for (const file of ["0101_operations", "0115_students", "0117_roles"]) {
    db.exec(
      await Bun.file(join(root, "services/backend/migrations", `${file}.sql`)).text(),
    );
  }

  return db;
}
