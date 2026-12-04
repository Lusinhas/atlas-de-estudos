import type { Client } from "../fixtures";
import { reviewedJson } from "../transcriptions/mark";

export const nums = Array.from({ length: 60 }, (_, i) => i + 1).filter((n) => n !== 40);
export const own = [23, 24, 25, 26, 27];

export const common = { totalOriginal: 60, qualificationExam: 1, missingNumbers: [40] };
export const parentMeta = { ...common, includedNumbers: nums };
export const localMeta = {
  ...common,
  includedNumbers: own,
  relatedExamSourceKey: "uerj-referencia",
};

export async function seed(client: Client) {
  const db = client.env.DB;
  const institution = crypto.randomUUID();
  const target = crypto.randomUUID();
  const source = crypto.randomUUID();
  const exam = db.prepare(`INSERT INTO exams(id,source_key,institution_id,year,phase,
    booklet,title,source_url,metadata,created_at)
    VALUES(?,?,?,2027,'1ª fase',?,?,'https://example.org/eq1.pdf',?,'2026-01-01')`);

  await db.batch([
    db
      .prepare(`INSERT INTO institutions(id,slug,name,short_name,created_at)
      VALUES(?,'uerj','UERJ','UERJ','2026-01-01')`)
      .bind(institution),
    exam.bind(
      source,
      "uerj-referencia",
      institution,
      "Inglês",
      "1º EQ",
      JSON.stringify(parentMeta),
    ),
    exam.bind(
      target,
      "uerj-frances",
      institution,
      "Francês",
      "1º EQ",
      JSON.stringify(localMeta),
    ),
  ]);

  const principal = await questions(db, source, nums);
  const translated = await questions(db, target, own);

  return { source, target, principal, translated };
}

async function questions(db: D1Database, exam: string, numbers: number[]) {
  const ids = new Map(numbers.map((n) => [n, crypto.randomUUID()]));
  const insert = db.prepare(`INSERT INTO questions(id,exam_id,number,kind,statement,
    statement_text,created_at,metadata) VALUES(?,?,?,'objetiva','[]','','2026-01-01',${reviewedJson})`);

  await db.batch([...ids].map(([number, id]) => insert.bind(id, exam, number)));

  return ids;
}

export type Sample = Awaited<ReturnType<typeof seed>>;
