import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { catalogDatabaseTest as test } from "../../inputs/bun";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Deployment, migrate } from "../fixtures";

test("a revisão incremental conserva classificações manuais e protege o texto da redação", () => {
  using job = new Deployment();
  const result = Bun.spawnSync({
    cmd: [process.execPath, "run", "db:d1:editions", "--file-only", "--out", job.out],
  });
  expect(result.exitCode, result.stderr.toString()).toBe(0);
  const sql = readFileSync(join(job.out, "editions.sql"), "utf8");
  using db = new Database(":memory:");
  migrate(db);
  db.exec(sql);
  const official = db
    .query<{ id: string; difficulty: string }, []>(`SELECT id,difficulty FROM questions
    WHERE metadata->>'$.difficultyReview.basis'='official' LIMIT 2`)
    .all();
  const [prior, manual] = official;

  if (!prior || !manual) {
    throw new Error("Faltam duas classificações oficiais no acervo.");
  }

  db.query(`UPDATE questions SET difficulty='outro',
    metadata=json_set(metadata,'$.difficultyReview.basis','rule-estimate',
    '$.difficultyReview.label','outro') WHERE id=?`).run(prior.id);
  db.query("UPDATE questions SET difficulty='outro' WHERE id=?").run(manual.id);
  const path = join(
    import.meta.dir,
    "../../../services/api/data/transcripts/unesp.json",
  );
  const record = JSON.parse(readFileSync(path, "utf8")).find(
    (row: { kind: string }) => row.kind === "essay",
  );
  const { title, theme, context } = record.before;
  db.query(`INSERT OR IGNORE INTO institutions (id,slug,name,short_name,created_at)
    VALUES ('banca-de-teste',?,'Banca','Banca','2026')`).run(record.parent);
  db.query(`INSERT INTO essay_prompts (id, slug, source_key, institution_id, year,
    title, theme, context, source_url, created_at) VALUES ('proposta','proposta',?,
    (SELECT id FROM institutions WHERE slug=?),?,?,?,?,?,'2026')`).run(
    record.key,
    record.parent,
    record.number,
    title,
    theme,
    JSON.stringify(context),
    record.url,
  );
  db.exec(sql);
  const rating = db.query("SELECT difficulty FROM questions WHERE id=?");
  expect(rating.values(prior.id)).toEqual([[prior.difficulty]]);
  expect(rating.values(manual.id)).toEqual([["outro"]]);
  const visible = db.query(
    "SELECT title FROM student_essay_prompts WHERE id='proposta'",
  );
  expect(visible.values()).toEqual([[record.original.title]]);
  const modified = "Revisão da instituição";
  db.query("UPDATE essay_prompts SET title=? WHERE id='proposta'").run(modified);
  db.exec(sql);
  expect(visible.get()).toBeNull();
  expect(db.query("SELECT title FROM essay_prompts WHERE id='proposta'").get()).toEqual(
    {
      title: modified,
    },
  );
}, 120_000);
