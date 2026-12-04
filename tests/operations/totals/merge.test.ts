import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Deployment, migrate } from "../fixtures";
import { generate } from "../solutions/fixture";

const key = "prova-santa-casa-2027-1dia-gerais";

test.each(["incremental", "integral"])(
  "%s preenche só o denominador confirmado e conserva a edição local",
  (mode) => {
    using job = new Deployment();
    prepare(job);
    job.generate("--local");
    using db = new Database(":memory:");
    migrate(db);
    job.apply(db);
    const files = generate(job, mode);
    const apply = () => {
      for (const sql of files) {
        db.exec(sql);
      }
    };
    const get =
      db.query(`SELECT e.question_count AS count,e.metadata->>'$.totalOriginal' AS original,
    e.metadata->>'$.editor' AS edited,
    (SELECT count(*) FROM student_questions q WHERE q.exam_id=e.id) AS visible
    FROM exams e WHERE e.source_key=?`);
    const set = db.query(
      "UPDATE exams SET metadata=?,question_count=1 WHERE source_key=?",
    );

    set.run(JSON.stringify({ editor: "nota própria" }), key);
    apply();
    expect(get.get(key)).toEqual({
      count: 1,
      original: 80,
      edited: "nota própria",
      visible: 1,
    });

    set.run(JSON.stringify({ editor: "nota própria", totalOriginal: 81 }), key);
    apply();
    expect(get.get(key)).toEqual({
      count: 1,
      original: 81,
      edited: "nota própria",
      visible: 1,
    });

    set.run(JSON.stringify({ editor: "nota própria", originalQuestionCount: 79 }), key);
    apply();
    expect(get.get(key)).toEqual({
      count: 1,
      original: null,
      edited: "nota própria",
      visible: 1,
    });

    set.run(JSON.stringify({ editor: "nota própria" }), key);
    db.query("UPDATE exams SET source_url=? WHERE source_key=?").run(
      "https://example.org/versao-revisada",
      key,
    );
    apply();
    expect(get.get(key)).toEqual({
      count: 1,
      original: null,
      edited: "nota própria",
      visible: 1,
    });
  },
  60_000,
);

function prepare(job: Deployment) {
  const rows = JSON.parse(
    readFileSync(
      join(import.meta.dir, "../../../services/api/data/totals.json"),
      "utf8",
    ),
  );
  const extent = rows.find((r: { key: string }) => r.key === key);
  const exam = job.archive.exams[0];
  const question = job.archive.questions[0];

  if (!extent || !exam || !question) {
    throw new Error("Falta o caderno do teste.");
  }

  job.archive.institutions.push({
    slug: extent.board,
    name: "Santa Casa",
    shortName: "Santa Casa",
  });
  Object.assign(exam, {
    sourceKey: key,
    institutionSlug: extent.board,
    year: extent.year,
    booklet: extent.booklet,
    phase: extent.phase,
    sourceUrl: extent.url,
    questionCount: 1,
  });
  Object.assign(question, {
    examSourceKey: key,
    metadata: { transcription: { status: "verified" } },
  });
}
