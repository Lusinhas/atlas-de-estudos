import { tree } from "../../planning/ranges";

export function subjectTreeGuard(db: D1Database, keys: string) {
  return db
    .prepare(`WITH RECURSIVE ${tree}
      UPDATE subjects SET id=NULL
      WHERE id IN (SELECT value FROM json_each(?))
        AND id NOT IN (SELECT id FROM tree)`)
    .bind(keys);
}
