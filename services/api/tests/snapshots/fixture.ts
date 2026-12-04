export function version(db: D1Database, id: string, label: string) {
  const blocks = JSON.stringify([{ type: "paragraph", role: "body", text: label }]);

  return db.batch([
    db
      .prepare("UPDATE questions SET statement=?,has_solution=1 WHERE id=?")
      .bind(blocks, id),
    db
      .prepare(`INSERT INTO question_choices(id,question_id,letter,position,content)
      VALUES(?,?,'A',0,?) ON CONFLICT(question_id,letter)
      DO UPDATE SET content=excluded.content`)
      .bind(crypto.randomUUID(), id, blocks),
    db
      .prepare(`INSERT INTO question_solutions(id,question_id,steps,parts,why,created_at)
      VALUES(?,?,'[]','[]',?,'2024-01-01T00:00:00Z') ON CONFLICT(question_id)
      DO UPDATE SET why=excluded.why`)
      .bind(crypto.randomUUID(), id, label),
  ]);
}

export function afterBatch(db: D1Database, update: () => Promise<unknown>) {
  return new Proxy(db, {
    get(target, key) {
      if (key === "batch") {
        return async (queries: D1PreparedStatement[]) => {
          const result = await target.batch(queries);
          await update();

          return result;
        };
      }

      const value = Reflect.get(target, key, target);

      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}
