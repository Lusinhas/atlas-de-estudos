import type { Client } from "../fixtures";
import { courses, exams } from "../public/seed";
import { document, source } from "./material";

export async function seed(client: Client) {
  await courses(client);
  const ids = await exams(client);
  const db = client.env.DB;
  const order = ["orbita", "rascunho", "ondas"];

  await db.batch([
    db
      .prepare("UPDATE questions SET source_key=? WHERE id=?")
      .bind(source, ids.question),
    db.prepare(
      `UPDATE lessons SET source_key='orbita',position=4
          WHERE published_at IS NOT NULL`,
    ),
    db.prepare("UPDATE lessons SET source_key='rascunho' WHERE published_at IS NULL"),
    db
      .prepare(`INSERT INTO lessons(
        id,source_key,module_id,slug,title,content,published_at,created_at)
      SELECT ?,'ondas',module_id,'fisica--ondas','Ondas','[]',published_at,created_at
      FROM lessons WHERE source_key='orbita'`)
      .bind(crypto.randomUUID()),
    db
      .prepare(
        "INSERT INTO course_study_orders(course_slug,lessons) VALUES('fisica',?)",
      )
      .bind(JSON.stringify(order)),
    db
      .prepare("INSERT INTO lesson_studies(source_key,document) VALUES('orbita',?)")
      .bind(JSON.stringify(document)),
  ]);

  return ids.question;
}
