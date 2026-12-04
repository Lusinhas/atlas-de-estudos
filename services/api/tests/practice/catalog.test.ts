import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { Practice } from "../../src/preparation/practice";

test("cada suplemento de aula da carga oferece a seleção integral do catálogo", async () => {
  const sql = new URL("../../../../packages/database/data/study.sql", import.meta.url);
  const catalog = await Practice.load();
  const db = new Database(":memory:");

  try {
    db.run(
      "CREATE TABLE course_study_orders(course_slug TEXT PRIMARY KEY,lessons TEXT)",
    );
    db.run("CREATE TABLE lesson_studies(source_key TEXT PRIMARY KEY, document TEXT)");
    db.exec(readFileSync(sql, "utf8"));

    const rows = db
      .query<{ key: string; examples: string | null }, []>(
        "SELECT source_key AS key, document->'$.adaptations' AS examples FROM lesson_studies",
      )
      .all();

    expect(rows.length).toBeGreaterThan(0);

    for (const { key, examples } of rows) {
      const expected = catalog.forLesson(key);
      expect(expected?.length, key).toBeGreaterThanOrEqual(10);
      expect(JSON.parse(examples ?? "null"), key).toEqual(expected);
    }
  } finally {
    db.close();
  }
});
