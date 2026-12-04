import registry from "../../resources/partitions.json";
import { type Client, confirm } from "../fixtures";
import { reviewedJson } from "../transcriptions/mark";

export async function seed(
  client: Client,
  institution = "fuvest",
  year = institution === "fuvest" ? 2020 : 2021,
) {
  const db = client.env.DB;
  const source = registry.find(
    (item) => (item.board ?? "fuvest") === institution && item.year === year,
  );

  confirm(source, "Fonte conferida");
  const date = "2021-01-01";
  const board = crypto.randomUUID();
  const archive = crypto.randomUUID();
  const supplement = crypto.randomUUID();
  const total = source.count ?? 90;
  const exam = db.prepare(`INSERT INTO exams(id,source_key,institution_id,year,phase,
    booklet,title,kind,source_url,answer_url,metadata,created_at)
    VALUES(?,?,?,?,'1ª fase',?,?,'vestibular',?,?,'{}',?)`);

  await db.batch([
    db
      .prepare(`INSERT INTO institutions(id,slug,name,short_name,created_at)
      VALUES(?,?,?,?,?)`)
      .bind(board, institution, institution, institution, date),
    exam.bind(
      archive,
      source.archive,
      board,
      source.year,
      source.archiveBooklet ?? `caderno ${source.version}`,
      "Principal",
      source.document,
      source.answer,
      date,
    ),
    exam.bind(
      supplement,
      source.supplement,
      board,
      source.year,
      source.supplementBooklet ?? source.version,
      "Fragmento",
      source.alternate,
      source.alternateAnswer ?? source.answer,
      date,
    ),
  ]);

  const ids = Array.from({ length: total }, () => crypto.randomUUID());
  const slots = source.supplementNumbers ?? [total - 18];
  const insert = db.prepare(`INSERT INTO questions(id,exam_id,number,kind,statement,
    statement_text,created_at,metadata) VALUES(?,?,?,'objetiva','[]','',?,${reviewedJson})`);

  await db.batch(
    ids.map((id, i) =>
      insert.bind(id, slots.includes(i + 1) ? supplement : archive, i + 1, date),
    ),
  );

  return { archive, supplement, ids };
}
