import type { Client } from "../fixtures";
import { reviewedJson } from "../transcriptions/mark";

export const boards = [
  "enem",
  "fuvest",
  "unicamp",
  "unesp",
  "unifesp",
  "famema",
  "famerp",
  "santa-casa",
  "uerj",
  "uece",
  "uel",
  "ufu",
];

export async function courses(client: Client) {
  const db = client.env.DB;
  const course = crypto.randomUUID();
  const module = crypto.randomUUID();
  const date = "2024-01-02T00:00:00.000Z";
  const content = JSON.stringify([{ type: "paragraph", text: "Órbita", role: "body" }]);

  await db.batch([
    db
      .prepare(`INSERT INTO courses(id,slug,title,area,created_at)
      VALUES(?,'fisica','Física','natureza',?)`)
      .bind(course, date),
    db
      .prepare(`INSERT INTO modules(id,course_id,slug,title,created_at)
      VALUES(?,?,'movimento','Movimento',?)`)
      .bind(module, course, date),
    db
      .prepare(`INSERT INTO lessons(id,module_id,slug,title,content,search_text,
      published_at,created_at) VALUES(?,?,'fisica--orbitas','Órbitas',?,'órbita',?,?)`)
      .bind(crypto.randomUUID(), module, content, date, date),
    db
      .prepare(`INSERT INTO lessons(id,module_id,slug,title,content,created_at)
      VALUES(?,?,'rascunho','Rascunho',?,?)`)
      .bind(crypto.randomUUID(), module, content, date),
  ]);
}

export async function exams(client: Client) {
  const db = client.env.DB;
  const date = "2024-01-02T00:00:00.000Z";
  const content = '[{"type":"paragraph","text":"A órbita","role":"body"}]';
  const sample = { exam: "", question: "" };

  for (const slug of boards) {
    const id = crypto.randomUUID();
    const exam = crypto.randomUUID();
    const question = crypto.randomUUID();

    await db.batch([
      db
        .prepare(`INSERT INTO institutions(id,slug,name,short_name,created_at)
        VALUES(?,?,?,?,?)`)
        .bind(id, slug, slug.toUpperCase(), slug.toUpperCase(), date),
      db
        .prepare(`INSERT INTO exams(id,institution_id,year,title,metadata,created_at)
        VALUES(?,?,2025,'Terra','{}',?)`)
        .bind(exam, id, date),
      db
        .prepare(`INSERT INTO questions(id,exam_id,number,statement,statement_text,
        metadata,created_at) VALUES(?,?,1,?,'A órbita',${reviewedJson},?)`)
        .bind(question, exam, content, date),
    ]);

    sample.exam = exam;
    sample.question = question;
  }

  return sample;
}
