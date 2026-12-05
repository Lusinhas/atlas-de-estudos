import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { databaseTest as test } from "../../../../tests/inputs/bun";
import { beforeUpgrade, history, migrate } from "./fixture";

test("preserva IDs, referências, histórico e conteúdo editorial anterior", () => {
  using db = new Database(":memory:");
  beforeUpgrade(db);
  const original = history(db);
  const prompt = db
    .query<Record<string, unknown>, []>("SELECT rowid AS rowid,* FROM essay_prompts")
    .get();
  expect(prompt).not.toBeNull();

  migrate(db);
  expect(history(db)).toEqual(original);
  expect(db.query("SELECT rowid AS rowid,* FROM essay_prompts").get()).toEqual({
    ...prompt,
    metadata: "{}",
  });
  expect(db.query("SELECT * FROM student_questions").all()).toEqual([]);
  expect(db.query("SELECT * FROM student_essay_prompts").all()).toEqual([]);

  for (const table of ["questions", "essay_prompts"]) {
    const columns = (name: string) =>
      db
        .query<{ name: string }, []>(
          `SELECT name FROM pragma_table_info('${name}') ORDER BY cid`,
        )
        .all()
        .map((row) => row.name);
    expect(columns(`student_${table}`)).toEqual(["rowid", ...columns(table)]);
  }
});

test("publica somente o status textual exato e preserva outros metadados", () => {
  using db = new Database(":memory:");
  beforeUpgrade(db);
  migrate(db);

  for (const [table, id] of [
    ["questions", "q"],
    ["essay_prompts", "p"],
  ] as const) {
    const save = db.prepare(`UPDATE ${table} SET metadata=? WHERE id=?`);
    const visible = db.query(`SELECT * FROM student_${table} WHERE id=?`);
    const raw = db.query(`SELECT rowid AS rowid,* FROM ${table} WHERE id=?`);

    for (const status of [
      null,
      false,
      1,
      "VERIFIED",
      " verified",
      "verified ",
      ["verified"],
      { verified: true },
    ]) {
      save.run(JSON.stringify({ transcription: { status } }), id);
      expect(visible.get(id)).toBeNull();
    }

    const metadata = {
      source: "Editora",
      transcription: { status: "verified", page: 2 },
    };
    save.run(JSON.stringify(metadata), id);
    expect(visible.get(id)).toEqual(raw.get(id));
    save.run('{"transcription":{"status":"pending"}}', id);
    expect(visible.get(id)).toBeNull();
    expect(raw.get(id)).not.toBeNull();
  }
});

test("consulta questões por prova e propostas por ano com os índices parciais", () => {
  using db = new Database(":memory:");
  beforeUpgrade(db);
  migrate(db);
  const queries = [
    [
      "SELECT id FROM student_questions WHERE exam_id='prova' ORDER BY number,id",
      "questions_verified_exam_idx",
    ],
    [
      "SELECT slug FROM student_essay_prompts ORDER BY year DESC,slug",
      "essay_prompts_verified_year_idx",
    ],
  ] as const;

  for (const [sql, name] of queries) {
    const rows = db.query<{ detail: string }, []>(`EXPLAIN QUERY PLAN ${sql}`).all();
    const plan = rows.map((row) => row.detail).join("\n");
    expect(plan).toContain(name);
    expect(plan).not.toContain("TEMP B-TREE");
  }
});
