import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { catalogDatabaseTest as test } from "../../inputs/bun";
import { Deployment, migrate } from "../fixtures";

const data = join(import.meta.dir, "../../../services/api/data");
const key = "uerj-2014-discursivo-lingua-portuguesa-04";

test("a limpeza isolada exige a origem, o corpo e a marca da mesma questão", () => {
  using job = new Deployment();
  using db = new Database(":memory:");
  migrate(db);
  const item = records("transcripts/uerj.json").find(
    (row: { key: string }) => row.key === key,
  );
  const booklet = records("booklets/" + item.parent + ".json");
  const notice = booklet.questions.find(
    (q: { sourceKey: string }) => q.sourceKey === key,
  ).metadata.wording;
  const cleanup = Bun.spawnSync({
    cmd: [
      process.execPath,
      "scripts/deploy/index.ts",
      "wording",
      "--file-only",
      "--local",
      "--config",
      join(job.root, "wrangler.json"),
      "--out",
      job.out,
    ],
  });
  expect(cleanup.exitCode, cleanup.stderr.toString()).toBe(0);
  const sql = readFileSync(join(job.out, "wording.sql"), "utf8");
  db.query(`INSERT INTO exams(id,source_key,institution_id,year,title,metadata,created_at)
    VALUES('e',?,'uerj',2014,'Prova','{}','2014')`).run(item.parent);
  const original = item.original;
  db.query(`INSERT INTO questions(
      id,source_key,exam_id,number,statement,context,answer,source_url,metadata,created_at
    ) VALUES('q',?,'e',?,?,?,?,?,'{}','2014')`).run(
    key,
    item.number,
    JSON.stringify(original.statement),
    JSON.stringify(original.context),
    original.answer,
    item.url,
  );
  const change = db.query("UPDATE questions SET metadata=? WHERE id='q'");
  const read = db.query("SELECT metadata->>'$.wording' FROM questions WHERE id='q'");

  for (const wording of [
    "Parecer do editor",
    "Comando adaptado, com referência ao material de apoio integral.",
  ]) {
    change.run(JSON.stringify({ wording, transcription: item.evidence }));
    db.exec(sql);
    expect(read.values()).toEqual([[wording]]);
  }

  change.run(JSON.stringify({ wording: notice, transcription: item.evidence }));
  db.exec(sql);
  db.exec(sql);
  expect(read.values()).toEqual([[null]]);

  change.run(JSON.stringify({ wording: notice, transcription: item.evidence }));
  db.query("UPDATE questions SET statement='[]' WHERE id='q'").run();
  db.exec(sql);
  expect(read.values()).toEqual([[notice]]);
}, 60_000);

function records(file: string) {
  return JSON.parse(readFileSync(join(data, file), "utf8"));
}
